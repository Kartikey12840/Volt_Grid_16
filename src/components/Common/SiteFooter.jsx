import React, { useState } from 'react';
import { Shield, FileText, Mail, X, ExternalLink, Download } from 'lucide-react';
import VoltGridLogo from './VoltGridLogo.jsx';

const LEGAL_TOPICS = {
  privacy: {
    title: 'Privacy Policy — VoltGrid AI',
    icon: Shield,
    body: [
      'VoltGrid AI stores only the minimum account details (name, work email, organization, and hashed credentials) required for authenticated scenario planning and hardware control.',
      'Public endpoints (including /api/bss and /api/scenarios) redact personal driver names and vehicle plates for unauthenticated visitors.',
      'Hardware telemetry and ThingsBoard device tokens are held exclusively in server-side environment variables and PostgreSQL logs; no third-party ad trackers or marketing cookies are used.'
    ]
  },
  terms: {
    title: 'Terms of Service — VoltGrid AI',
    icon: FileText,
    body: [
      'Site optimization rankings (MCLP coverage lift, demand capture, and revenue estimates) are decision-support models calibrated for urban EV planning and do not substitute for licensed DISCOM electrical load feasibility studies.',
      'Remote breaker switching and dual-bay load balancing commands (/api/telemetry) are restricted to authorized administrator sessions.',
      'Service telemetry availability relies on upstream ThingsBoard Cloud and municipal grid connectivity.'
    ]
  },
  contact: {
    title: 'Contact & Operator Support',
    icon: Mail,
    body: [
      'Operations Desk: support@voltgrid-ai.in',
      'Hardware & OCPP Integrations: hardware-ops@voltgrid-ai.in',
      'Headquarters: Indiranagar EV Smart-Grid Innovation Lab, Bengaluru 560038, India',
      'For commercial EV station pilot inquiries or custom city onboarding, include your target city, transformer capacity (kVA), and charger count.'
    ]
  }
};

export default function SiteFooter({ dark = false, onNavigateHome }) {
  const [activeTopic, setActiveTopic] = useState(null);
  const topic = activeTopic ? LEGAL_TOPICS[activeTopic] : null;
  const TopicIcon = topic?.icon || Shield;

  return (
    <>
      <footer
        className={`border-t text-xs mt-auto ${
          dark
            ? 'bg-slate-900 border-slate-800 text-slate-300'
            : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <VoltGridLogo className="w-7 h-7 shrink-0" />
            <div>
              <strong className={dark ? 'text-slate-100' : 'text-slate-900'}>VoltGrid AI</strong>
              <span className="mx-1.5" aria-hidden="true">•</span>
              <span>Smart EV Charging &amp; Edge-AI Grid Platform</span>
              <span className="block sm:inline sm:ml-2">
                Support:{' '}
                <a
                  href="mailto:support@voltgrid-ai.in"
                  className={`underline font-semibold ${
                    dark ? 'text-blue-300 hover:text-blue-200' : 'text-blue-700 hover:text-blue-800'
                  }`}
                >
                  support@voltgrid-ai.in
                </a>
              </span>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-2">
            {onNavigateHome && (
              <button
                type="button"
                onClick={onNavigateHome}
                className={`min-h-[44px] px-3 py-2 rounded-lg font-semibold transition-colors ${
                  dark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Dashboard Home
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTopic('privacy')}
              className={`min-h-[44px] px-3 py-2 rounded-lg font-semibold transition-colors ${
                dark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveTopic('terms')}
              className={`min-h-[44px] px-3 py-2 rounded-lg font-semibold transition-colors ${
                dark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setActiveTopic('contact')}
              className={`min-h-[44px] px-3 py-2 rounded-lg font-semibold transition-colors ${
                dark ? 'text-blue-300 hover:bg-slate-800' : 'text-blue-700 hover:bg-blue-50'
              }`}
            >
              Contact
            </button>
            <a
              href="/VoltGrid_AI_Project_Guide_and_Deck.pdf"
              download="VoltGrid_AI_Project_Guide_and_Deck.pdf"
              className={`min-h-[44px] px-3 py-2 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors ${
                dark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Deck PDF</span>
            </a>
            <a
              href="https://github.com/Kartikey12840/Volt_Grid_16"
              target="_blank"
              rel="noopener noreferrer"
              className={`min-h-[44px] px-3 py-2 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors ${
                dark ? 'text-slate-100 bg-slate-800 hover:bg-slate-700' : 'text-slate-800 bg-slate-100 hover:bg-slate-200'
              }`}
            >
              <span>GitHub Repo</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </nav>
        </div>
      </footer>

      {topic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
        >
          <div className="bg-white text-slate-800 border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <TopicIcon className="w-5 h-5 text-blue-600" />
                <h2 id="legal-modal-title" className="text-base font-bold text-slate-900">
                  {topic.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                aria-label="Close legal dialog"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              {topic.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
