import React from "react";

/**
 * Horizontal stepper component for conference portal multi-step form.
 * Shows all steps with their completion status and connects them with a horizontal line.
 */
const ConferenceStepper = ({ steps, currentStep, onStepClick }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = step.stepNumber < currentStep;
          const isCurrent = step.stepNumber === currentStep;
          const isPending = step.stepNumber > currentStep;
          const isClickable = isCompleted && onStepClick;

          return (
            <React.Fragment key={step.id}>
              {/* Step item */}
              <div
                className={`flex flex-col items-center ${
                  isClickable ? "cursor-pointer group" : ""
                }`}
                onClick={() => isClickable && onStepClick(step.stepNumber)}
              >
                {/* Step indicator */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                    isCompleted
                      ? "bg-green-100 text-green-600"
                      : isCurrent
                      ? "bg-[#32373F] text-white ring-2 ring-gray-100"
                      : "bg-gray-100 text-gray-400"
                  } ${isClickable ? "group-hover:scale-110" : ""}`}
                >
                  {isCompleted ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    step.stepNumber
                  )}
                </div>

                {/* Step content */}
                <div className="mt-1.5 text-center">
                  <h4
                    className={`text-xs font-medium ${
                      isCompleted
                        ? "text-green-700"
                        : isCurrent
                        ? "text-[#32373F]"
                        : "text-gray-400"
                    }`}
                  >
                    {step.title}
                  </h4>
                </div>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${
                    step.stepNumber < currentStep ? "bg-green-500" : "bg-gray-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

    </div>
  );
};

export default ConferenceStepper;



