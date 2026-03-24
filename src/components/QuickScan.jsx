import StepAIUse from './StepAIUse';
import StepStates from './StepStates';
import StepAITypes from './StepAITypes';
import StepDataTypes from './StepDataTypes';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';

const STEP_LABELS = [
  'AI Usage',
  'Locations',
  'AI Types',
  'Data Types',
];

export default function QuickScan({ quickScan, onComplete }) {
  const {
    currentStep,
    scan,
    canProceed,
    nextStep,
    prevStep,
    goToStep,
    isComplete,
    isLastRequired,
    isOptionalStep,
    totalSteps,
    lastRequiredStep,
    toggleSelection,
  } = quickScan;

  const stepComponents = [
    <StepAIUse key={0} scan={scan} toggleSelection={toggleSelection} />,
    <StepStates key={1} scan={scan} toggleSelection={toggleSelection} />,
    <StepAITypes key={2} scan={scan} toggleSelection={toggleSelection} />,
    <StepDataTypes key={3} scan={scan} toggleSelection={toggleSelection} />,
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <h2 className="text-2xl font-bold text-gray-900">QuickScan</h2>
          <p className="text-gray-500 mt-1 text-sm">
            Answer a few questions to discover which AI laws apply to your organization.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pb-4">
          <div className="flex items-center gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => {
              const isActive = i === currentStep;
              const isDone =
                i < currentStep ||
                (i <= lastRequiredStep && isComplete && i <= currentStep);
              const isOptional = i > lastRequiredStep;

              return (
                <button
                  key={i}
                  onClick={() => goToStep(i)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
                    transition-all duration-200 cursor-pointer
                    ${isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isDone
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-gray-100 text-gray-500'
                    }
                  `}
                >
                  {isDone && !isActive ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <span>{i + 1}</span>
                  )}
                  <span className="hidden sm:inline">
                    {STEP_LABELS[i]}
                    {isOptional && ' (Optional)'}
                  </span>
                </button>
              );
            })}
          </div>
          {/* Progress line */}
          <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="px-6 py-4 min-h-[320px]">
          {stepComponents[currentStep]}
        </div>

        {/* Navigation */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className={`
              flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium
              transition-colors duration-200
              ${currentStep === 0
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-100 cursor-pointer'
              }
            `}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-3">
            {/* Skip button for optional step */}
            {isOptionalStep && (
              <button
                onClick={nextStep}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
              >
                Skip
              </button>
            )}

            {/* View Results when complete and on last required or optional step */}
            {isComplete && (isLastRequired || isOptionalStep) ? (
              <div className="flex items-center gap-3">
                {isLastRequired && (
                  <button
                    onClick={nextStep}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
                  >
                    Add more detail
                    <ChevronRight className="w-4 h-4 inline ml-1" />
                  </button>
                )}
                <button
                  onClick={onComplete}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors duration-200 shadow-sm cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  View Results
                </button>
              </div>
            ) : (
              <button
                onClick={nextStep}
                disabled={!canProceed}
                className={`
                  flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-medium
                  transition-colors duration-200 shadow-sm
                  ${canProceed
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }
                `}
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
