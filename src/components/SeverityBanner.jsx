import { ShieldAlert, Shield, ShieldCheck } from 'lucide-react';
import { SEVERITY_CONFIG } from '../utils/constants';

const iconMap = {
  ShieldAlert,
  Shield,
  ShieldCheck,
};

export default function SeverityBanner({ severity }) {
  if (!severity) return null;

  const config = SEVERITY_CONFIG[severity.level] || SEVERITY_CONFIG.low;
  const IconComponent = iconMap[config.icon] || Shield;
  const showPulse = severity.level === 'critical' || severity.level === 'high';

  return (
    <div
      className={`w-full rounded-xl border ${config.bg} ${config.border} p-5`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${config.badge}`}
        >
          <IconComponent className="h-6 w-6" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className={`text-lg font-bold ${config.text}`}>
              {severity.label}
            </h2>
            {showPulse && (
              <span className="relative flex h-3 w-3">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                    severity.level === 'critical'
                      ? 'bg-red-400'
                      : 'bg-amber-400'
                  }`}
                />
                <span
                  className={`relative inline-flex h-3 w-3 rounded-full ${
                    severity.level === 'critical'
                      ? 'bg-red-500'
                      : 'bg-amber-500'
                  }`}
                />
              </span>
            )}
          </div>
          <p className={`mt-0.5 text-sm ${config.text} opacity-80`}>
            {severity.description}
          </p>
        </div>
      </div>
    </div>
  );
}
