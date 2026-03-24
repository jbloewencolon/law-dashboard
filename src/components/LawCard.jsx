import { useState } from 'react';
import {
  MapPin,
  ExternalLink,
  Calendar,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';
import { PRIORITY_CONFIG } from '../utils/constants';

const statusStyles = {
  enacted: 'bg-green-100 text-green-800',
  active: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  proposed: 'bg-gray-100 text-gray-700',
};

export default function LawCard({ law }) {
  const [expanded, setExpanded] = useState(false);

  if (!law) return null;

  const priority = law.priority || 'P3';
  const pConfig = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.P3;
  const title = law.short_name || law.policy_name || 'Untitled Law';
  const status = (law.status || '').toLowerCase();
  const statusClass = statusStyles[status] || 'bg-gray-100 text-gray-700';
  const requirementsCount = law.requirements?.length || 0;
  const summary = law.summary || '';
  const needsTruncation = summary.length > 180;
  const displaySummary =
    !expanded && needsTruncation ? summary.slice(0, 180) + '...' : summary;

  return (
    <div
      className={`rounded-lg border ${pConfig.borderClass} bg-white p-4 transition-shadow hover:shadow-md`}
    >
      {/* Header row: priority badge + title */}
      <div className="mb-2 flex items-start gap-3">
        <span
          className={`inline-flex shrink-0 items-center rounded px-2 py-0.5 text-xs font-bold ${pConfig.bgClass}`}
        >
          {priority} &middot; {pConfig.label}
        </span>

        <h3 className="min-w-0 flex-1 text-sm font-semibold text-gray-900 leading-snug">
          {title}
        </h3>
      </div>

      {/* Metadata row */}
      <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {law.jurisdiction_name && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {law.jurisdiction_name}
          </span>
        )}

        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusClass}`}
        >
          {status || 'unknown'}
        </span>

        {law.effective_date && (
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {law.effective_date}
          </span>
        )}

        {requirementsCount > 0 && (
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {requirementsCount} requirement{requirementsCount !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Summary */}
      {summary && (
        <div className="mb-2">
          <p className="text-sm leading-relaxed text-gray-600">
            {displaySummary}
          </p>
          {needsTruncation && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
            >
              {expanded ? (
                <>
                  Show less <ChevronUp className="h-3 w-3" />
                </>
              ) : (
                <>
                  Read more <ChevronDown className="h-3 w-3" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Match reason */}
      {law._matchReason && (
        <p className="mb-2 text-xs text-gray-500 italic">{law._matchReason}</p>
      )}

      {/* Trigger tags */}
      {law._triggers && law._triggers.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {law._triggers.map((trigger) => (
            <span
              key={trigger}
              className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
            >
              {trigger.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      )}

      {/* External link */}
      {law.url && (
        <a
          href={law.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
        >
          View full text <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}
