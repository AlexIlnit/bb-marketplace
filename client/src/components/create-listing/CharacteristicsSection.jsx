export default function CharacteristicsSection({
  sectionRef,
  sectionNumber,
  characteristicConfig,
  characteristics,
  onChange,
  getFieldOptions,
  isFieldDisabled,
  getFieldPlaceholder,
}) {
  if (!characteristicConfig?.fields?.length) return null;

  const renderOptions = (field) => {
    const options = getFieldOptions(field) ?? field.options ?? [];

    return options.map((option) => {
      if (typeof option === "string" || typeof option === "number") {
        return (
          <option key={option} value={option}>
            {option}
          </option>
        );
      }

      return (
        <option key={option.value} value={option.value}>
          {option.label ?? option.name ?? option.value}
        </option>
      );
    });
  };

  return (
    <section
      ref={sectionRef}
      className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {sectionNumber}
        </span>

        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Характеристики
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Укажите параметры объявления
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {characteristicConfig.fields.map((field) => {
          const value = characteristics[field.name] ?? "";
          const disabled = isFieldDisabled(field);
          const options = getFieldOptions(field) ?? field.options ?? [];
          const placeholder =
            getFieldPlaceholder(field) || `Выберите ${field.label.toLowerCase()}`;

          return (
            <div
              key={field.name}
              className={field.fullWidth ? "sm:col-span-2" : ""}
            >
              <label
                htmlFor={`characteristic-${field.name}`}
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                {field.label}
                {field.required && (
                  <span className="ml-1 text-red-500">*</span>
                )}
              </label>

              {field.type === "select" ? (
                <select
                  id={`characteristic-${field.name}`}
                  value={value}
                  onChange={(event) =>
                    onChange(field.name, event.target.value)
                  }
                  disabled={disabled}
                  required={field.required}
                  className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">{placeholder}</option>
                  {renderOptions(field)}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  id={`characteristic-${field.name}`}
                  value={value}
                  onChange={(event) =>
                    onChange(field.name, event.target.value)
                  }
                  disabled={disabled}
                  required={field.required}
                  placeholder={placeholder}
                  rows={3}
                  className="w-full resize-y rounded-xl border border-gray-300 px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              ) : (
                <input
                  id={`characteristic-${field.name}`}
                  type={field.type || "text"}
                  value={value}
                  onChange={(event) =>
                    onChange(field.name, event.target.value)
                  }
                  disabled={disabled}
                  required={field.required}
                  placeholder={placeholder}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              )}

              {field.description && (
                <p className="mt-1 text-xs text-gray-500">
                  {field.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}