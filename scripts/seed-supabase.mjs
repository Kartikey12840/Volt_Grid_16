import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { CITIES_MAP, CITIES_LIST } from '../src/data/cities.js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

loadEnvLocal();

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false }
});

async function seed() {
  console.log('Seeding cities, stations, demand_zones, and bss_slots...');

  for (const meta of CITIES_LIST) {
    const data = CITIES_MAP[meta.id];
    const { error: cityErr } = await supabase.from('cities').upsert({
      id: data.id,
      name: data.name,
      state: data.state,
      tagline: meta.tagline,
      center_lat: data.center[0],
      center_lng: data.center[1],
      zoom: data.zoom || 12,
      bounds: data.bounds || null,
      baseline_coverage: data.baselineCoverage,
      baseline_demand_served: data.baselineDemandServed,
      baseline_avg_utilization: data.baselineAvgUtilization,
      total_fleet_est: data.totalFleetEst,
      existing_stations_count: data.existingStations.length
    });
    if (cityErr) throw cityErr;

    const existingRows = (data.existingStations || []).map(s => ({
      id: s.id,
      city_id: data.id,
      kind: 'existing',
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      charger_type: s.charger_type || 'DC Fast',
      power_kw: s.power_kw || 60,
      ports: s.ports || 4,
      status: s.status || 'Operational',
      operator: s.operator || 'VoltGrid Partner',
      address: s.address || `${data.name}`,
      source: 'seed',
      reasons: [],
      nearby_amenities: [],
      priority: null,
      metadata: {}
    }));

    const candidateRows = (data.candidateSites || []).map(c => ({
      id: c.id,
      city_id: data.id,
      kind: 'candidate',
      name: c.name,
      lat: c.lat,
      lng: c.lng,
      charger_type: c.suggested_config || 'DC Fast Hub',
      power_kw: 120,
      ports: 4,
      status: 'Candidate',
      operator: 'VoltGrid Expansion',
      address: `${c.name}, ${data.name}`,
      demand_score: c.demand_score,
      coverage_gap_score: c.coverage_gap_score,
      accessibility_score: c.accessibility_score,
      grid_fit_score: c.grid_fit_score,
      utilization_score: c.utilization_score,
      estimated_coverage_lift: c.estimated_coverage_lift,
      estimated_utilization: c.estimated_utilization,
      suggested_config: c.suggested_config,
      reasons: c.reasons || [],
      nearby_amenities: c.nearby_amenities || [],
      priority: c.priority || 'HIGH',
      source: 'seed',
      metadata: {
        composite_score: c.composite_score,
        rank: c.rank,
        is_modeled: Boolean(c.is_modeled)
      }
    }));

    const { error: stnErr } = await supabase
      .from('stations')
      .upsert([...existingRows, ...candidateRows]);
    if (stnErr) throw stnErr;

    const zoneRows = (data.demandZones || []).map(z => ({
      id: z.id,
      city_id: data.id,
      name: z.name,
      lat: z.lat,
      lng: z.lng,
      polygon: z.polygon || [],
      demand_index: z.demand_index,
      population_density: z.population_density,
      commercial_index: z.commercial_index,
      ev_density_index: z.ev_density_index,
      category: z.category,
      initially_covered: Boolean(z.initially_covered)
    }));

    if (zoneRows.length > 0) {
      const { error: zoneErr } = await supabase.from('demand_zones').upsert(zoneRows);
      if (zoneErr) throw zoneErr;
    }

    // Seed 20 BSS slots if none exist for this city
    const { count } = await supabase
      .from('bss_slots')
      .select('id', { count: 'exact', head: true })
      .eq('city_id', data.id);

    if (!count || count === 0) {
      const slotRows = Array.from({ length: 20 }, (_, idx) => {
        const slotNumber = idx + 1;
        const status = slotNumber <= 14 ? 'charged' : slotNumber <= 18 ? 'charging' : 'empty';
        const packSoc = status === 'charged' ? 100 : status === 'charging' ? 62 + ((slotNumber * 7) % 25) : 14;
        return {
          city_id: data.id,
          slot_number: slotNumber,
          status,
          pack_soc_pct: packSoc
        };
      });
      const { error: slotErr } = await supabase.from('bss_slots').insert(slotRows);
      if (slotErr) throw slotErr;
    }
  }

  const adminPass = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(18).toString('base64url');
  const plannerPass = process.env.SEED_PLANNER_PASSWORD || crypto.randomBytes(18).toString('base64url');

  // Seed default profiles (idempotent by email)
  const defaultProfiles = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'System Administrator',
      email: 'admin@voltgrid.ai',
      password_hash: hashPassword(adminPass),
      role: 'admin',
      organization: 'VoltGrid AI Operations',
      title: 'Lead Systems Architect',
      avatar: '⚡',
      scenarios_count: 2
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Karthik Patel',
      email: 'planner@voltgrid.ai',
      password_hash: hashPassword(plannerPass),
      role: 'user',
      organization: 'Urban Mobility Planning Team',
      title: 'Senior EV Infrastructure Planner',
      avatar: '🧭',
      scenarios_count: 1
    }
  ];

  for (const prof of defaultProfiles) {
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', prof.email)
      .maybeSingle();
    if (!existing) {
      const { error: profErr } = await supabase.from('profiles').insert(prof);
      if (profErr) throw profErr;
    }
  }

  // Seed 2 public benchmark scenarios if scenarios table is empty
  const { count: scenCount } = await supabase
    .from('scenarios')
    .select('id', { count: 'exact', head: true });

  if (!scenCount || scenCount === 0) {
    const { error: scenErr } = await supabase.from('scenarios').insert([
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        user_id: '11111111-1111-4111-8111-111111111111',
        user_name: 'System Administrator',
        name: 'Bengaluru — Maximum Coverage (3 Stations)',
        city_id: 'bengaluru',
        city_name: 'Bengaluru',
        objective_id: 'max_coverage',
        objective_name: 'Maximum Coverage',
        station_count: 3,
        coverage_lift: 22.6,
        projected_coverage: 90.6,
        stations_list: ['Marathahalli Junction (ORR Bypass)', 'Bellandur Ecospace Outer Ring Road', 'Whitefield Hope Farm Junction'],
        is_public: true
      },
      {
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        user_id: '22222222-2222-4222-8222-222222222222',
        user_name: 'Karthik Patel',
        name: 'Mumbai — Balanced Suburban Expansion (3 Stations)',
        city_id: 'mumbai',
        city_name: 'Mumbai',
        objective_id: 'balanced',
        objective_name: 'Balanced Optimization',
        station_count: 3,
        coverage_lift: 19.4,
        projected_coverage: 83.9,
        stations_list: ['Goregaon Link Road Hub', 'Andheri-Kurla Road Corridor', 'Vashi Palm Beach Gateway'],
        is_public: true
      }
    ]);
    if (scenErr) throw scenErr;
  }

  // Seed initial activity logs if empty
  const { count: logCount } = await supabase
    .from('activity_logs')
    .select('id', { count: 'exact', head: true });

  if (!logCount || logCount === 0) {
    await supabase.from('activity_logs').insert([
      {
        user_id: '11111111-1111-4111-8111-111111111111',
        user_name: 'System Administrator',
        action: 'SYSTEM_BOOT',
        details: 'Initialized VoltGrid AI PostgreSQL backend & ThingsBoard telemetry bridge'
      },
      {
        user_id: '22222222-2222-4222-8222-222222222222',
        user_name: 'Karthik Patel',
        action: 'OPTIMIZATION_RUN',
        details: 'Computed Maximum Coverage benchmark for Bengaluru (3 stations)'
      }
    ]);
  }

  console.log('Database seeding completed cleanly.');
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
