import { Check, Tag } from "lucide-react";

export default function PriceSection({
  sectionRef,
  sectionNumber,
  price,
  isFree,
  onPriceChange,
  onFreeChange,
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
          <h2 className="text-lg font-semibold text-gray-900">Цена</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Укажите стоимость или отдайте бесплатно
          </p>
        </div>
      </div>

      <label
        htmlFor="listing-price"
        className="mb-1.5 block text-sm font-medium text-gray-700"
      >
        Стоимость
      </label>

      <div className="relative">
        <Tag
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          id="listing-price"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={isFree ? "" : price}
          onChange={(event) => onPriceChange(event.target.value)}
          disabled={isFree}
          placeholder="Например, 150"
          className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-16 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">
          BYN
        </span>
      </div>

      <button
        type="button"
        onClick={() => onFreeChange(!isFree)}
        className={`mt-4 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
          isFree
            ? "border-green-500 bg-green-50"
            : "border-gray-200 hover:bg-gray-50"
        }`}
      >
        <span>
          <span className="block text-sm font-medium text-gray-800">
            Отдам бесплатно
          </span>
          <span className="mt-0.5 block text-xs text-gray-500">
            Объявление будет отображаться с пометкой «Бесплатно»
          </span>
        </span>

        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            isFree
              ? "border-green-600 bg-green-600 text-white"
              : "border-gray-300 bg-white"
          }`}
        >
          {isFree && <Check size={14} />}
        </span>
      </button>
    </section>
  );
}