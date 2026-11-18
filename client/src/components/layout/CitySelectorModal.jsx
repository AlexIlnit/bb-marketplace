
import { MapPin, Search, X, Check, ArrowRight } from "lucide-react";

export default function CitySelectorModal({
  open,
  onClose,
  selectedRegion,
  setSelectedRegion,
  selectedCity,
  setSelectedCity,
  citySearch,
  setCitySearch,
  filteredCities,
  regions,
  selectionLabel,
  adsCount,
  onApply,
}) {
  if (!open) return null;

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-[#07152e]/70 backdrop-blur-md
        p-3 sm:p-5
      "
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="
          flex h-[90vh] w-full max-w-5xl flex-col
          overflow-hidden rounded-3xl
          border border-blue-100
          bg-white
          shadow-[0_25px_80px_rgba(3,18,56,0.35)]
          animate-in fade-in zoom-in-95 duration-200
        "
      >
        {/* HEADER */}
        <div
          className="
            relative shrink-0 overflow-hidden
            bg-gradient-to-br
            from-[#101d3b]
            via-[#142e61]
            to-[#1764d8]
            px-4 pb-4 pt-4
            sm:px-6
          "
        >
          {/* DECORATIVE GLOW */}
          <div className="
            pointer-events-none absolute
            -right-20 -top-32
            h-64 w-64 rounded-full
            bg-blue-400/15 blur-3xl
          " />

          <div className="
            pointer-events-none absolute
            -bottom-24 left-1/3
            h-48 w-48 rounded-full
            bg-indigo-400/10 blur-3xl
          " />

          {/* TOP ROW */}
          <div className="relative flex items-center gap-3">

            {/* TITLE */}
            <div className="
              flex shrink-0 items-center gap-3
            ">
              <div className="
                flex h-11 w-11 items-center justify-center
                rounded-xl border border-white/20
                bg-white/10 text-white
                shadow-inner shadow-white/10
              ">
                <MapPin size={21} />
              </div>

              <div className="hidden sm:block">
                <h2 className="
                  text-base font-bold leading-tight text-white
                ">
                  Выберите город
                </h2>

                <p className="
                  mt-1 text-[11px] text-blue-100/75
                ">
                  Объявления рядом с вами
                </p>
              </div>
            </div>

            {/* CURRENT CITY */}
            <div className="
              hidden md:flex min-w-0 max-w-60
              items-center gap-2
              rounded-xl border border-white/15
              bg-white/10 px-3
              h-10
            ">
              <MapPin
                size={15}
                className="shrink-0 text-blue-200"
              />

              <div className="min-w-0">
                <div className="
                  text-[9px] font-semibold
                  uppercase tracking-wide text-blue-200
                ">
                  Ваш выбор
                </div>

                <div
                  className="
                    mt-0.5 truncate
                    text-xs font-semibold text-white
                  "
                  title={selectionLabel}
                >
                  {selectionLabel}
                </div>
              </div>
            </div>

            {/* SEARCH */}
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="
                  absolute left-3.5 top-1/2
                  -translate-y-1/2 text-slate-400
                "
              />

              <input
                id="city-search"
                name="citySearch"
                autoFocus
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Найти город..."
                className="
                  h-10 w-full rounded-xl
                  border border-white/20
                  bg-white px-10 pr-9
                  text-sm font-medium text-slate-900
                  outline-none
                  placeholder:text-slate-400
                  shadow-sm
                  transition-all duration-200
                  focus:border-blue-300
                  focus:ring-4 focus:ring-blue-300/20
                "
              />

              {citySearch && (
                <button
                  type="button"
                  onClick={() => setCitySearch("")}
                  aria-label="Очистить поиск"
                  className="
                    absolute right-2 top-1/2
                    flex h-6 w-6 -translate-y-1/2
                    items-center justify-center
                    rounded-lg text-slate-400
                    transition hover:bg-slate-100
                    hover:text-slate-700
                  "
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* CLOSE */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl border border-white/15
                bg-white/10 text-white
                transition-all duration-200
                hover:border-white/30
                hover:bg-white/20
                hover:rotate-90
              "
            >
              <X size={20} />
            </button>
          </div>

          {/* MOBILE CURRENT CITY */}
          <div className="
            relative mt-3 flex items-center gap-2
            text-xs md:hidden
          ">
            <span className="text-blue-100/70">
              Ваш выбор:
            </span>

            <span className="
              truncate font-semibold text-white
            ">
              {selectionLabel}
            </span>
          </div>

          {/* REGIONS */}
          <div className="relative mt-4">

            <div className="
              mb-2 flex items-center justify-between
            ">
              <span className="
                text-[10px] font-bold uppercase
                tracking-[0.12em] text-blue-100/70
              ">
                Выберите регион
              </span>

              <span className="
                text-[10px] text-blue-100/70
              ">
                Городов: {filteredCities.length}
              </span>
            </div>

            <div className="
              grid grid-cols-3 gap-1.5
              sm:grid-cols-5 lg:grid-cols-6
            ">

              {/* ALL BELARUS */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRegion("Все города");
                  setSelectedCity("Вся Беларусь");
                  setCitySearch("");
                }}
                className={`
                  flex h-9 items-center justify-center
                  rounded-lg border px-2
                  text-[10px] sm:text-[11px]
                  font-bold transition-all duration-200
                  ${
                    selectedRegion === "Все города"
                      ? "border-white bg-white text-[#173d80] shadow-lg"
                      : "border-white/15 bg-white/10 text-white hover:border-white/40 hover:bg-white/20"
                  }
                `}
              >
                Вся Беларусь
              </button>

              {/* REGIONS */}
              {Object.entries(regions).map(
                ([region, regionCities]) => {
                  const active = selectedRegion === region;

                  return (
                    <button
                      key={region}
                      type="button"
                      onClick={() => {
                        setSelectedRegion(region);
                        setSelectedCity("");
                        setCitySearch("");
                      }}
                      title={region}
                      className={`
                        flex h-9 min-w-0 items-center
                        justify-center gap-1
                        rounded-lg border px-2
                        text-[10px] sm:text-[11px]
                        font-semibold transition-all duration-200
                        ${
                          active
                            ? "border-white bg-white text-[#173d80] shadow-lg"
                            : "border-white/15 bg-white/10 text-white hover:border-white/40 hover:bg-white/20"
                        }
                      `}
                    >
                      <span className="truncate">
                        {region}
                      </span>

                      <span className={`
                        shrink-0 rounded-full px-1
                        text-[8px] font-bold
                        ${
                          active
                            ? "bg-blue-100 text-blue-700"
                            : "bg-white/15 text-blue-100"
                        }
                      `}>
                        {regionCities.length}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>

        {/* CITIES */}
        <div className="
          flex-1 min-h-0 overflow-y-auto
          bg-slate-50
          px-4 py-4 sm:px-6
        ">

          {/* CITY HEADER */}
          <div className="
            mb-4 flex items-center justify-between gap-2
          ">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="
                truncate text-sm font-bold text-[#101d3b]
              ">
                {selectedRegion === "Все города"
                  ? "Города Беларуси"
                  : selectedRegion}
              </h3>

              {selectedCity !== "Вся Беларусь" && (
                <span className="
                  max-w-36 truncate rounded-lg
                  border border-blue-100
                  bg-blue-50 px-2 py-1
                  text-[10px] font-semibold text-blue-700
                ">
                  {selectedCity}
                </span>
              )}
            </div>

            <span className="
              shrink-0 text-[10px] font-medium
              text-slate-400
            ">
              {filteredCities.length} городов
            </span>
          </div>

          {/* CITY LIST */}
          {filteredCities.length > 0 ? (
            <div className="
              grid grid-cols-2 gap-2
              sm:grid-cols-3
              lg:grid-cols-4
              xl:grid-cols-5
            ">
              {filteredCities.map((cityName) => {
                const selected = cityName === selectedCity;

                return (
                  <button
                    key={cityName}
                    type="button"
                    onClick={() =>
  setSelectedCity((prev) => (prev === cityName ? "" : cityName))
}
                    className={`
                      group relative flex min-h-12
                      min-w-0 items-center gap-2.5
                      rounded-xl border px-3 py-2.5
                      text-left
                      transition-all duration-200
                      ${
                        selected
                          ? "border-blue-500 bg-gradient-to-r from-[#142e61] to-[#1764d8] shadow-lg shadow-blue-900/15"
                          : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/70 hover:shadow-sm"
                      }
                    `}
                  >
                    <div className={`
                      flex h-8 w-8 shrink-0
                      items-center justify-center
                      rounded-lg transition-all duration-200
                      ${
                        selected
                          ? "bg-white/15 text-white"
                          : "bg-blue-50 text-blue-600 group-hover:bg-blue-100"
                      }
                    `}>
                      <MapPin size={15} />
                    </div>

                    <span className={`
                      min-w-0 flex-1 truncate
                      text-xs sm:text-[13px]
                      ${
                        selected
                          ? "font-semibold text-white"
                          : "font-medium text-slate-700 group-hover:text-blue-800"
                      }
                    `}>
                      {cityName}
                    </span>

                    {selected && (
                      <div className="
                        flex h-5 w-5 shrink-0
                        items-center justify-center
                        rounded-full bg-white text-blue-700
                      ">
                        <Check size={13} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            /* EMPTY */
            <div className="
              flex h-64 flex-col items-center
              justify-center rounded-2xl
              border border-slate-200 bg-white
              text-center
            ">
              <div className="
                mb-3 flex h-12 w-12
                items-center justify-center
                rounded-2xl bg-blue-50 text-blue-500
              ">
                <Search size={21} />
              </div>

              <p className="
                text-sm font-bold text-[#101d3b]
              ">
                Город не найден
              </p>

              <p className="
                mt-1 text-xs text-slate-400
              ">
                Попробуйте изменить поисковый запрос
              </p>

              <button
                type="button"
                onClick={() => setCitySearch("")}
                className="
                  mt-4 rounded-xl
                  bg-blue-50 px-4 py-2
                  text-xs font-semibold text-blue-700
                  transition hover:bg-blue-100
                "
              >
                Очистить поиск
              </button>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="
          shrink-0 border-t border-slate-200
          bg-white px-4 py-3 sm:px-6
        ">
          <div className="flex items-center gap-3">

            {/* SELECTED CITY */}
            <div className="
              hidden min-w-0 flex-1 items-center gap-2.5
              sm:flex
            ">
              <div className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-xl bg-blue-50 text-blue-600
              ">
                <MapPin size={17} />
              </div>

              <div className="min-w-0">
                <div className="
                  text-[10px] font-medium text-slate-400
                ">
                  Выбранное местоположение
                </div>

                <div className="
                  truncate text-xs font-bold text-[#101d3b]
                ">
                  {selectionLabel}
                </div>
              </div>
            </div>

            {/* RESET */}
            {selectedCity !== "Вся Беларусь" && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCity("Вся Беларусь");
                }}
                className="
                  h-10 shrink-0 rounded-xl
                  border border-slate-200
                  px-3 sm:px-4
                  text-xs font-semibold text-slate-600
                  transition-all duration-200
                  hover:border-blue-200
                  hover:bg-blue-50
                  hover:text-blue-700
                "
              >
                Сбросить
              </button>
            )}

            {/* APPLY */}
            <button
              type="button"
              onClick={onApply}
              className="
                group flex h-11 flex-1 sm:flex-none
                items-center justify-center gap-2
                rounded-xl
                bg-gradient-to-r
                from-[#173d80] to-[#2563eb]
                px-4 sm:px-5
                text-xs sm:text-sm font-bold text-white
                shadow-lg shadow-blue-900/20
                transition-all duration-200
                hover:-translate-y-0.5
                hover:shadow-xl hover:brightness-110
                active:translate-y-0 active:scale-[0.98]
              "
            >
              <MapPin size={16} />

              <span className="whitespace-nowrap">
                Показать объявления
              </span>

              <span className="
                rounded-md bg-white/15
                px-1.5 py-1
                text-[10px] font-bold
              ">
                {adsCount}
              </span>

              <ArrowRight
                size={15}
                className="
                  hidden sm:block
                  transition-transform duration-200
                  group-hover:translate-x-1
                "
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
