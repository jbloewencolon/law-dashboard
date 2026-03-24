import { Wrench, Rocket, Users, Building2, Compass, AlertTriangle } from 'lucide-react';
import { AI_USE_OPTIONS } from '../utils/constants';

const ICON_MAP = {
  Wrench,
  Rocket,
  Users,
  Building2,
  Compass,
};

export default function StepAIUse({ scan, toggleSelection }) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        How does your organization use AI?
      </h3>
      <p className="text-sm text-gray-500 mb-4">Select all that apply.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {AI_USE_OPTIONS.map((option) => {
          const selected = scan.aiUse.includes(option.id);
          const Icon = ICON_MAP[option.icon];

          return (
            <button
              key={option.id}
              onClick={() => toggleSelection('aiUse', option.id)}
              className={`
                relative flex items-start gap-3 p-4 rounded-xl border-2 text-left
                transition-all duration-200 cursor-pointer
                ${selected
                  ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }
              `}
            >
              <div
                className={`
                  flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
                  ${selected ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'}
                `}
              >
                {Icon && <Icon className="w-5 h-5" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 text-sm">{option.label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{option.description}</div>

                {option.alert && selected && (
                  <div className="flex items-start gap-1.5 mt-2 p-2 rounded-lg bg-amber-50 border border-amber-200">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span className="text-xs text-amber-700">{option.alert}</span>
                  </div>
                )}
              </div>

              {/* Selection indicator */}
              {selected && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
