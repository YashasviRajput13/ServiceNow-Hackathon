import { Check } from 'lucide-react';

interface StepProgressProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEPS = [
  { id: 1, label: 'Share concern' },
  { id: 2, label: 'Next step' },
  { id: 3, label: 'Confirm summary' },
  { id: 4, label: 'Track progress' },
] as const;

export function StepProgress({ currentStep }: StepProgressProps) {
  return (
    <nav aria-label="Support request progress" className="mb-6">
      <ol className="grid grid-cols-4 gap-2 sm:gap-4">
        {STEPS.map((step) => {
          const isComplete = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex flex-col gap-2"
            >
              <div
                className={`h-1.5 w-full rounded-full transition-colors ${
                  isComplete || isCurrent ? 'bg-[#0F6B5D]' : 'bg-[#DFD5C3]'
                }`}
              />
              <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                    isComplete
                      ? 'bg-[#0F6B5D] text-white'
                      : isCurrent
                        ? 'border-2 border-[#0F6B5D] text-[#0F6B5D]'
                        : 'border border-[#C9BDA9] text-[#6B6257]'
                  }`}
                >
                  {isComplete ? <Check className="h-3 w-3" aria-hidden="true" /> : step.id}
                </span>
                <span
                  className={`truncate font-medium ${
                    isCurrent || isComplete ? 'text-[#1F1D1A]' : 'text-[#6B6257]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
