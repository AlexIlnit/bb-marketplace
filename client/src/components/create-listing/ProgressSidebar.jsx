
import { Check, Circle, ChevronRight } from "lucide-react";

export default function ProgressSidebar({
  steps = [],
  activeStep = 1,
  isStepCompleted,
  progress = 0,
  completedCount,
  onStepClick,
}) {
  const totalSteps = steps.length;

  const completed = completedCount ??
    steps.filter((_, index) =>
      isStepCompleted?.(index + 1)
    ).length;

  return (
    <aside className="hidden h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:block">
      {/* Заголовок */}
      <div className="mb-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-gray-900">
            Заполнение объявления
          </h2>

          <span className="text-sm font-bold tabular-nums text-blue-600">
            {progress}%
          </span>
        </div>

        {/* Полоса прогресса */}
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Заполнение объявления"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500 ease-out"
            style={{
              width: `${Math.min(100, Math.max(0, progress))}%`,
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Заполнено разделов
          </p>

          <span className="text-xs font-medium text-gray-600 tabular-nums">
            {completed} из {totalSteps}
          </span>
        </div>
      </div>

      {/* Этапы */}
      <div className="space-y-1">
        {steps.map((step, index) => {
          const number = index + 1;
          const completedStep = Boolean(isStepCompleted?.(number));
          const active = activeStep === number;

          // Поддерживаем и строки, и объекты.
          const title =
            typeof step === "string"
              ? step
              : step.title || step.label || `Шаг ${number}`;

          const description =
            typeof step === "object" ? step.description : null;

          return (
            <button
              key={number}
              type="button"
              onClick={() => onStepClick?.(number)}
              aria-current={active ? "step" : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {/* Иконка */}
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                  completedStep
                    ? "bg-green-100 text-green-700"
                    : active
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {completedStep ? (
                  <Check size={15} strokeWidth={2.5} />
                ) : (
                  <Circle size={13} />
                )}
              </span>

              {/* Название */}
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm ${
                    active
                      ? "font-semibold"
                      : completedStep
                        ? "font-medium text-gray-700"
                        : "font-medium"
                  }`}
                >
                  {title}
                </span>

                {description && (
                  <span className="mt-0.5 block truncate text-xs text-gray-400">
                    {description}
                  </span>
                )}
              </span>

              <ChevronRight
                size={15}
                className={`shrink-0 transition-all ${
                  active
                    ? "translate-x-0 text-blue-600 opacity-100"
                    : "text-gray-300 opacity-0 group-hover:opacity-100"
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
