import { MapPin } from "lucide-react";

export default function LocationSection({
  sectionRef,
  sectionNumber,
  region,
  city,
  regions,
  availableCities,
  onRegionChange,
  onCityChange,
}) {
  const regionNames = Object.keys(regions || {});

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
          <h2 className="text-lg font-semibold text-gray-900">Местоположение</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Укажите регион и город
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="listing-region"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Область <span className="text-red-500">*</span>
          </label>

          <select
            id="listing-region"
            value={region}
            onChange={(event) => onRegionChange(event.target.value)}
            required
            className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Выберите область</option>
            <option value="Все города">Вся Беларусь</option>
            {regionNames
              .filter((name) => name !== "Все города")
              .map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="listing-city"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Город <span className="text-red-500">*</span>
          </label>

          <select
            id="listing-city"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            disabled={!region || availableCities.length === 0}
            required
            className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
          >
            <option value="">Выберите город</option>
            {availableCities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-gray-50 px-4 py-3 text-xs text-gray-500">
        <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
        <span>
          Правильное местоположение поможет покупателям найти ваше объявление.
        </span>
      </div>
    </section>
  );
}