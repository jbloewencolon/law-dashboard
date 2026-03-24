import { MapPin, Check } from 'lucide-react';
import { STATES, TOP_10_STATES } from '../utils/constants';

export default function StepStates({ scan, toggleSelection }) {
  const selectedCount = scan.states.length;

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        Where does your organization operate?
      </h3>
      <p className="text-sm text-gray-500 mb-4">
        Select all states where you have customers, employees, or operations.
        {selectedCount > 0 && (
          <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">
            <MapPin className="w-3 h-3" />
            {selectedCount} selected
          </span>
        )}
      </p>

      {/* Quick Select */}
      <div className="mb-4">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Quick Select — Top States
        </div>
        <div className="flex flex-wrap gap-2">
          {TOP_10_STATES.map((code) => {
            const state = STATES.find((s) => s.code === code);
            const selected = scan.states.includes(code);

            return (
              <button
                key={code}
                onClick={() => toggleSelection('states', code)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
                  transition-all duration-200 cursor-pointer
                  ${selected
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                {selected && <Check className="w-3.5 h-3.5" />}
                {state?.name ?? code}
              </button>
            );
          })}
        </div>
      </div>

      {/* All States Grid */}
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
        All States &amp; Territories
      </div>
      <div className="max-h-56 overflow-y-auto rounded-xl border border-gray-200 p-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
          {STATES.map((state) => {
            const selected = scan.states.includes(state.code);

            return (
              <button
                key={state.code}
                onClick={() => toggleSelection('states', state.code)}
                className={`
                  flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm text-left
                  transition-all duration-150 cursor-pointer
                  ${selected
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <span
                  className={`
                    flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center
                    ${selected
                      ? 'bg-indigo-600 border-indigo-600'
                      : 'border-gray-300 bg-white'
                    }
                  `}
                >
                  {selected && (
                    <Check className="w-3 h-3 text-white" />
                  )}
                </span>
                <span className="truncate">{state.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
