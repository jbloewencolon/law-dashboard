import { Fingerprint, Heart, DollarSign, GraduationCap, ShieldQuestion } from 'lucide-react';
import { DATA_TYPE_OPTIONS } from '../utils/constants';

const ICON_MAP = {
  Fingerprint,
  Heart,
  DollarSign,
  GraduationCap,
  ShieldQuestion,
};

export default function StepDataTypes({ scan, toggleSelection }) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        What sensitive data do you process?
        <span className="ml-2 text-xs font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
          (Optional)
        </span>
      </h3>
      <p className="text-sm text-gray-500 mb-4">
        This helps refine your results. Select all that apply, or skip this step.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {DATA_TYPE_OPTIONS.map((option) => {
          const selected = scan.dataTypes.includes(option.id);
          const Icon = ICON_MAP[option.icon];

          return (
            <button
              key={option.id}
              onClick={() => toggleSelection('dataTypes', option.id)}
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
              </div>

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
