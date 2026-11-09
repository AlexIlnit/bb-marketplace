import { Check } from "lucide-react";

const conditions = [
  {
    value: "used",
    label: "Б/у",
    description: "Товар уже был в использовании",
  },
  {
    value: "new",
    label: "Новый",
    description: "Товар новый, без использования",
  },
];

const sellerTypes = [
  {
    value: "private",
    label: "Частное лицо",
  },
  {
    value: "business",
    label: "Компания",
  },
];

export default function ConditionSection({
  sectionRef,
  sectionNumber,
  condition,
  sellerType,
  onConditionChange,
  onSellerTypeChange,
}) {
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
            Состояние и продавец
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Уточните состояние товара и тип продавца
          </p>
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-medium text-gray-700">
          Состояние товара
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {conditions.map((item) => {
            const selected = condition === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onConditionChange(item.value)}
                className={`relative rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                {selected && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                    <Check size={13} />
                  </span>
                )}
                <span className="block text-sm font-semibold text-gray-900">
                  {item.label}
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  {item.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-3 text-sm font-medium text-gray-700">
          Кто продаёт?
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sellerTypes.map((item) => {
            const selected = sellerType === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onSellerTypeChange(item.value)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition ${
                  selected
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.label}
                {selected && <Check size={17} />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}