-- VoltGrid AI Initial PostgreSQL Schema
-- Compliant with Supabase RLS & Postgres best practices

-- 1. User Profiles (synced or managed with auth / JWT)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  organization TEXT DEFAULT 'EV Infrastructure Partner',
  title TEXT DEFAULT 'Urban Mobility Planner',
  avatar TEXT DEFAULT '🧭',
  scenarios_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- 2. Cities Metadata
CREATE TABLE IF NOT EXISTS public.cities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  tagline TEXT,
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL,
  zoom INTEGER NOT NULL DEFAULT 12,
  bounds JSONB,
  baseline_coverage NUMERIC(5,2) NOT NULL,
  baseline_demand_served NUMERIC(5,2) NOT NULL,
  baseline_avg_utilization NUMERIC(5,2) NOT NULL,
  total_fleet_est INTEGER NOT NULL,
  existing_stations_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cities_public_read"
  ON public.cities FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Stations (Both existing operational chargers & candidate expansion sites)
CREATE TABLE IF NOT EXISTS public.stations (
  id TEXT PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('existing', 'candidate')),
  name TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  charger_type TEXT,
  power_kw INTEGER NOT NULL DEFAULT 60,
  ports INTEGER NOT NULL DEFAULT 4,
  status TEXT NOT NULL DEFAULT 'Operational',
  operator TEXT,
  address TEXT,
  demand_score INTEGER,
  coverage_gap_score INTEGER,
  accessibility_score INTEGER,
  grid_fit_score INTEGER,
  utilization_score INTEGER,
  estimated_coverage_lift NUMERIC(5,2),
  estimated_utilization NUMERIC(5,2),
  suggested_config TEXT,
  reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  source TEXT NOT NULL DEFAULT 'seed',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stations_city_kind ON public.stations (city_id, kind);

ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "stations_public_read"
  ON public.stations FOR SELECT
  TO anon, authenticated
  USING (true);

-- 4. Demand Zones per City
CREATE TABLE IF NOT EXISTS public.demand_zones (
  id TEXT PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  polygon JSONB NOT NULL DEFAULT '[]'::jsonb,
  demand_index INTEGER NOT NULL,
  population_density INTEGER,
  commercial_index INTEGER,
  ev_density_index INTEGER,
  category TEXT,
  initially_covered BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_demand_zones_city ON public.demand_zones (city_id);

ALTER TABLE public.demand_zones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "demand_zones_public_read"
  ON public.demand_zones FOR SELECT
  TO anon, authenticated
  USING (true);

-- 5. Saved & Shareable Optimization Scenarios
CREATE TABLE IF NOT EXISTS public.scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  user_name TEXT,
  name TEXT NOT NULL,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  city_name TEXT NOT NULL,
  objective_id TEXT NOT NULL,
  objective_name TEXT NOT NULL,
  station_count INTEGER NOT NULL CHECK (station_count BETWEEN 1 AND 12),
  coverage_lift NUMERIC(5,2) NOT NULL,
  projected_coverage NUMERIC(5,2) NOT NULL,
  stations_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  selected_candidates JSONB NOT NULL DEFAULT '[]'::jsonb,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scenarios_created ON public.scenarios (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scenarios_user ON public.scenarios (user_id);

ALTER TABLE public.scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "scenarios_select_public_or_own"
  ON public.scenarios FOR SELECT
  TO anon, authenticated
  USING (is_public = true OR (SELECT auth.uid()) = user_id);

CREATE POLICY "scenarios_insert_own"
  ON public.scenarios FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "scenarios_delete_own"
  ON public.scenarios FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 6. IoT Time-Series Telemetry Logs (ThingsBoard / ESP32 Bay 1 & Bay 2)
CREATE TABLE IF NOT EXISTS public.telemetry_logs (
  id BIGSERIAL PRIMARY KEY,
  bay_id TEXT NOT NULL CHECK (bay_id IN ('BAY_1', 'BAY_2')),
  voltage NUMERIC(6,2),
  current_a NUMERIC(6,2),
  temperature_c NUMERIC(5,2),
  power_w INTEGER,
  energy_wh NUMERIC(10,2),
  session_cost_inr NUMERIC(10,2),
  tariff_rate_inr NUMERIC(6,2),
  bay_status TEXT,
  throttle_level INTEGER,
  load_decision TEXT,
  overload_active BOOLEAN NOT NULL DEFAULT false,
  soc_pct INTEGER,
  raw_payload JSONB,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_bay_time ON public.telemetry_logs (bay_id, recorded_at DESC);

ALTER TABLE public.telemetry_logs ENABLE ROW LEVEL SECURITY;

-- 7. Hardware Alerts (48C Thermal Warning, 60C Emergency Cutoff, >3000W Overload)
CREATE TABLE IF NOT EXISTS public.hardware_alerts (
  id BIGSERIAL PRIMARY KEY,
  bay_id TEXT NOT NULL CHECK (bay_id IN ('BAY_1', 'BAY_2')),
  severity TEXT NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
  alert_type TEXT NOT NULL,
  message TEXT NOT NULL,
  metric_value NUMERIC(8,2),
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_created ON public.hardware_alerts (created_at DESC);

ALTER TABLE public.hardware_alerts ENABLE ROW LEVEL SECURITY;

-- 8. Battery Swapping Station (BSS) 20-Slot Rack & Reservations
CREATE TABLE IF NOT EXISTS public.bss_slots (
  id SERIAL PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL CHECK (slot_number BETWEEN 1 AND 20),
  status TEXT NOT NULL CHECK (status IN ('charged', 'charging', 'empty')),
  pack_soc_pct INTEGER NOT NULL DEFAULT 100 CHECK (pack_soc_pct BETWEEN 0 AND 100),
  reserved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reserved_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (city_id, slot_number)
);

ALTER TABLE public.bss_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bss_slots_public_read"
  ON public.bss_slots FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.bss_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  driver_name TEXT NOT NULL DEFAULT 'Fleet Driver',
  vehicle_reg TEXT,
  status TEXT NOT NULL DEFAULT 'RESERVED' CHECK (status IN ('RESERVED', 'COMPLETED', 'CANCELLED')),
  reserved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bss_res_city ON public.bss_reservations (city_id, reserved_at DESC);

ALTER TABLE public.bss_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bss_reservations_select_own"
  ON public.bss_reservations FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 9. Audit Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_created ON public.activity_logs (created_at DESC);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 10. Atomic BSS Swap Slot Reservation RPC (service_role only)
CREATE OR REPLACE FUNCTION public.reserve_bss_slot(
  p_city_id TEXT,
  p_slot_number INTEGER,
  p_user_id UUID DEFAULT NULL,
  p_driver_name TEXT DEFAULT 'Fleet Driver',
  p_vehicle_reg TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_slot public.bss_slots%ROWTYPE;
  v_res_id UUID;
  v_expires TIMESTAMPTZ := NOW() + INTERVAL '15 minutes';
BEGIN
  SELECT * INTO v_slot
  FROM public.bss_slots
  WHERE city_id = p_city_id AND slot_number = p_slot_number
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Slot not found');
  END IF;

  IF v_slot.status <> 'charged' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Slot is not ready for swap');
  END IF;

  IF v_slot.reserved_until IS NOT NULL AND v_slot.reserved_until > NOW() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Slot is already reserved');
  END IF;

  UPDATE public.bss_slots
  SET reserved_by = p_user_id,
      reserved_until = v_expires,
      updated_at = NOW()
  WHERE id = v_slot.id;

  INSERT INTO public.bss_reservations (city_id, slot_number, user_id, driver_name, vehicle_reg, status, expires_at)
  VALUES (p_city_id, p_slot_number, p_user_id, COALESCE(NULLIF(p_driver_name, ''), 'Fleet Driver'), p_vehicle_reg, 'RESERVED', v_expires)
  RETURNING id INTO v_res_id;

  RETURN jsonb_build_object(
    'ok', true,
    'reservationId', v_res_id,
    'cityId', p_city_id,
    'slotNumber', p_slot_number,
    'expiresAt', v_expires
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_bss_slot(TEXT, INTEGER, UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_bss_slot(TEXT, INTEGER, UUID, TEXT, TEXT) TO service_role;
