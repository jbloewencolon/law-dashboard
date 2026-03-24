import { useState } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  Eye,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { TIER_CONFIG, BOOKING_URL } from '../utils/constants';
import SeverityBanner from './SeverityBanner';
import LawCard from './LawCard';

const tierIconMap = {
  AlertTriangle,
  AlertCircle,
  Eye,
};

const tierColorMap = {
  red: 'border-red-300 bg-red-50 text-red-800',
  amber: 'border-amber-300 bg-amber-50 text-amber-800',
  gray: 'border-gray-300 bg-gray-50 text-gray-700',
};

const tierAccentMap = {
  red: 'border-l-red-500',
  amber: 'border-l-amber-500',
  gray: 'border-l-gray-400',
};

function StatCard({ label, value, accent }) {
  return (
    <div
      className={`rounded-lg border bg-white p-4 text-center shadow-sm ${
        accent || ''
      }`}
    >
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{label}</p>
    </div>
  );
}

function CollapsibleTierSection({ tierKey, laws }) {
  const [open, setOpen] = useState(tierKey === 'priority');
  const config = TIER_CONFIG[tierKey];
  if (!config || !laws || laws.length === 0) return null;

  const TierIcon = tierIconMap[config.icon] || Eye;
  const colorClasses = tierColorMap[config.color] || tierColorMap.gray;
  const accentClass = tierAccentMap[config.color] || tierAccentMap.gray;

  return (
    <div className={`rounded-lg border-l-4 ${accentClass} bg-white shadow-sm`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${colorClasses}`}
          >
            <TierIcon className="h-3.5 w-3.5" />
            {config.label}
          </span>
          <span className="text-sm text-gray-500">
            {laws.length} law{laws.length !== 1 ? 's' : ''}
          </span>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 text-gray-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-400" />
        )}
      </button>

      {!open && (
        <p className="px-4 pb-3 text-xs text-gray-400">{config.description}</p>
      )}

      {open && (
        <div className="flex flex-col gap-3 border-t border-gray-100 p-4">
          <p className="text-xs text-gray-400">{config.description}</p>
          {laws.map((law, idx) => (
            <LawCard key={law.id || law.policy_name || idx} law={law} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResultsDashboard({
  results,
  tieredResults,
  severity,
  profile,
  onReset,
}) {
  if (!results) return null;

  const { summary, watchlist } = results;
  const { priority, also, monitoring } = tieredResults || {};

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* 1. Severity Banner */}
      <SeverityBanner severity={severity} />

      {/* 2. Summary Stats Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Applicable"
          value={summary?.total ?? 0}
          accent="border-t-2 border-t-blue-500"
        />
        <StatCard
          label="High Priority"
          value={summary?.critical ?? 0}
          accent="border-t-2 border-t-red-500"
        />
        <StatCard
          label="Watchlist"
          value={summary?.watchlist ?? 0}
          accent="border-t-2 border-t-yellow-500"
        />
        <StatCard
          label="Obligations"
          value={summary?.obligations ?? 0}
          accent="border-t-2 border-t-purple-500"
        />
      </div>

      {/* 3. Tiered Results Sections */}
      <div className="space-y-4">
        <CollapsibleTierSection tierKey="priority" laws={priority} />
        <CollapsibleTierSection tierKey="also" laws={also} />
        <CollapsibleTierSection tierKey="monitoring" laws={monitoring} />
      </div>

      {/* 4. Watchlist Section */}
      {watchlist && watchlist.length > 0 && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-yellow-600" />
            <h3 className="text-sm font-semibold text-yellow-800">
              Pending Legislation
            </h3>
            <span className="rounded-full bg-yellow-200 px-2 py-0.5 text-xs font-medium text-yellow-800">
              {watchlist.length}
            </span>
          </div>
          <p className="mb-3 text-xs text-yellow-700">
            These laws are proposed or pending and may become enforceable. Keep
            them on your radar.
          </p>
          <div className="flex flex-col gap-3">
            {watchlist.map((law, idx) => (
              <LawCard key={law.id || law.policy_name || idx} law={law} />
            ))}
          </div>
        </div>
      )}

      {/* 5. Action Buttons */}
      <div className="flex flex-col gap-3 border-t border-gray-200 pt-6 sm:flex-row">
        <button
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          <RotateCcw className="h-4 w-4" />
          Start New Scan
        </button>
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Book Consultation
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
