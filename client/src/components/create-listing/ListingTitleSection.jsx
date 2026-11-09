export default function ListingTitleSection({
  sectionRef,
  sectionNumber,
  value,
  onChange,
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
            Название объявления
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Кратко опишите, что вы предлагаете
          </p>
        </div>
      </div>

      <label
        htmlFor="listing-title"
        className="mb-1.5 block text-sm font-medium text-gray-700"
      >
        Название <span className="text-red-500">*</span>
      </label>

      <input
        id="listing-title"
        name="title"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={100}
        placeholder="Например, iPhone 15 Pro в отличном состоянии"
        required
        className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <div className="mt-1.5 flex justify-end">
        <span className="text-xs text-gray-400">{value.length}/100</span>
      </div>
    </section>
  );
}