
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
  Check,
  Tag,
  Wallet,
  Package,
  UserRound,
} from "lucide-react";

import { useListingStore } from "../../store/listingStore";
import { useCategoryStore } from "../../store/categoryStore";
import { regions } from "../../data/regions";

function FilterSection({ title, icon: Icon, children }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2 px-1 text-gray-700">
        {Icon && (
          <Icon size={15} className="text-blue-500" />
        )}
        <span className="text-xs font-bold">
          {title}
        </span>
      </div>
      {children}
    </section>
  );
}

function FilterButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        min-w-0 rounded-xl border px-2 py-2.5
        text-[11px] font-medium leading-tight
        transition-all duration-200
        ${
          active
            ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
            : "border-blue-100 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50/50"
        }
      `}
    >
      {children}
    </button>
  );
}

export default function FilterSidebar() {
  const {
    totalListings,
    search,
    category,
    region,
    city,
    setCity,
    setRegion,
    priceFrom,
    priceTo,
    condition,
    sellerType,
    setSearch,
    setCategory,
    setPriceFrom,
    setPriceTo,
    setCondition,
    setSellerType,
    fetchListings,
  } = useListingStore();

  const { categories, fetchCategories } = useCategoryStore();

  const [open, setOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(search);
  const [openItems, setOpenItems] = useState({});
  const [locationExpanded, setLocationExpanded] = useState(false);
  const [categoryExpanded, setCategoryExpanded] = useState(false);

  const toggleItem = (id) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Загрузка категорий
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Синхронизация поиска
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  // Автоматическая фильтрация
  useEffect(() => {
    fetchListings(1);
  }, [
    search,
    category,
    region,
    city,
    priceFrom,
    priceTo,
    condition,
    sellerType,
    fetchListings,
  ]);

  // Задержка поиска
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== search) {
        setSearch(localSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearch, search, setSearch]);

  const fieldClass = `
    w-full min-w-0 rounded-xl
    border border-blue-100 bg-white
    px-3 py-2.5 text-xs text-gray-800
    placeholder:text-gray-400
    outline-none transition-all
    focus:border-blue-400 focus:ring-2 focus:ring-blue-100
  `;

  const resetFilters = () => {
    setLocalSearch("");
    setSearch("");
    setCategory("");
    setPriceFrom("");
    setPriceTo("");
    setCondition("");
    setSellerType("");
    setRegion("");
    setCity("");
  };

  const availableCategories = categories || [];

  const renderFiltersContent = () => (
    <div className="flex flex-col gap-6">

      {/* ПОИСК */}
      <FilterSection title="По названию" icon={Search}>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            name="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className={`${fieldClass} pl-9`}
            placeholder="Что ищем?"
            autoComplete="off"
          />
        </div>
      </FilterSection>

      {/* МЕСТОПОЛОЖЕНИЕ */}
      
<FilterSection title="Местоположение" icon={MapPin}>
  <div className="relative">

    {/* КОМПАКТНЫЙ ВЫБОР */}
    <button
      type="button"
      onClick={() => setLocationExpanded((prev) => !prev)}
      className={`
        flex w-full items-center justify-between gap-2
        rounded-xl border px-3 py-2.5
        text-xs transition-all
        ${
          locationExpanded
            ? "border-blue-300 bg-blue-50/70 text-blue-700"
            : "border-blue-100 bg-white text-gray-700 hover:border-blue-300"
        }
      `}
    >
      <span className="flex min-w-0 items-center gap-2">
        <MapPin size={14} className="shrink-0 text-blue-500" />
        <span className="truncate font-medium">
          {city || region || "Вся Беларусь"}
        </span>
      </span>

      <ChevronDown
        size={15}
        className={`shrink-0 text-gray-400 transition-transform ${
          locationExpanded ? "rotate-180" : ""
        }`}
      />
    </button>

    {/* РАСКРЫВАЮЩИЙСЯ СПИСОК ОБЛАСТЕЙ */}
    {locationExpanded && (
      <div className="mt-2 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-sm">

        <button
          type="button"
          onClick={() => {
            setRegion("");
            setCity("");
            setLocationExpanded(false);
          }}
          className={`
            flex w-full items-center justify-between
            px-3 py-2 text-[11px]
            ${
              !region && !city
                ? "bg-blue-50 font-semibold text-blue-700"
                : "text-gray-600 hover:bg-blue-50/60"
            }
          `}
        >
          Вся Беларусь
          {!region && !city && <Check size={13} />}
        </button>

        {Object.entries(regions)
          .filter(
            ([name]) =>
              name !== "Все города" &&
              name !== "Вся Беларусь"
          )
          .map(([regionName, cities]) => {
            const key = `region-${regionName}`;
            const isOpen = !!openItems[key];
            const active = region === regionName && !city;
            const hasActiveCity = region === regionName && !!city;

            return (
              <div key={regionName} className="border-t border-gray-100">

                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setRegion(regionName);
                      setCity("");
                      setLocationExpanded(false);
                    }}
                    className={`
                      flex-1 px-3 py-2 text-left text-[11px]
                      ${
                        active || hasActiveCity
                          ? "font-semibold text-blue-700"
                          : "text-gray-600 hover:bg-blue-50/50"
                      }
                    `}
                  >
                    {regionName}
                  </button>

                  {active && (
                    <Check size={13} className="mr-2 text-blue-600" />
                  )}

                  {cities.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleItem(key)}
                      className="
                        mr-1 flex h-7 w-7 items-center
                        justify-center rounded-lg
                        text-gray-400 hover:bg-blue-50 hover:text-blue-600
                      "
                      aria-label={`Города: ${regionName}`}
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* ГОРОДА */}
                {isOpen && cities.length > 0 && (
                  <div className="border-t border-gray-100 bg-slate-50/70 py-1">

                    <button
                      type="button"
                      onClick={() => {
                        setRegion(regionName);
                        setCity("");
                        setLocationExpanded(false);
                      }}
                      className="flex w-full items-center justify-between px-4 py-1.5 pl-7 text-left text-[10px] text-gray-500 hover:bg-blue-50"
                    >
                      Все города
                      {!city && region === regionName && (
                        <Check size={12} className="text-blue-600" />
                      )}
                    </button>

                    {cities.map((cityName) => {
                      const activeCity =
                        region === regionName && city === cityName;

                      return (
                        <button
                          key={cityName}
                          type="button"
                          onClick={() => {
                            setRegion(regionName);
                            setCity(cityName);
                            setLocationExpanded(false);
                          }}
                          className={`
                            flex w-full items-center justify-between
                            px-4 py-1.5 pl-7 text-left text-[10px]
                            ${
                              activeCity
                                ? "bg-blue-50 font-semibold text-blue-700"
                                : "text-gray-600 hover:bg-blue-50/60"
                            }
                          `}
                        >
                          {cityName}
                          {activeCity && (
                            <Check size={12} className="text-blue-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    )}
  </div>
</FilterSection>


      {/* КАТЕГОРИИ */}
      
<FilterSection title="Категория" icon={Tag}>
  <div className="relative">

    {/* КОМПАКТНЫЙ ВЫБОР */}
    <button
      type="button"
      onClick={() => setCategoryExpanded((prev) => !prev)}
      className={`
        flex w-full items-center justify-between gap-2
        rounded-xl border px-3 py-2.5
        text-xs transition-all
        ${
          categoryExpanded
            ? "border-blue-300 bg-blue-50/70 text-blue-700"
            : "border-blue-100 bg-white text-gray-700 hover:border-blue-300"
        }
      `}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Tag size={14} className="shrink-0 text-blue-500" />
        <span className="truncate font-medium">
          {availableCategories.find((cat) => cat.slug === category)?.name ||
            "Все категории"}
        </span>
      </span>

      <ChevronDown
        size={15}
        className={`shrink-0 text-gray-400 transition-transform ${
          categoryExpanded ? "rotate-180" : ""
        }`}
      />
    </button>

    {/* РАСКРЫВАЮЩИЙСЯ СПИСОК */}
    {categoryExpanded && (
      <div className="mt-2 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-sm">

        <button
          type="button"
          onClick={() => {
            setCategory("");
            setCategoryExpanded(false);
          }}
          className={`
            flex w-full items-center justify-between
            px-3 py-2 text-[11px]
            ${
              !category
                ? "bg-blue-50 font-semibold text-blue-700"
                : "text-gray-600 hover:bg-blue-50/60"
            }
          `}
        >
          Все категории
          {!category && <Check size={13} />}
        </button>

        {availableCategories
          .filter((cat) => !cat.parent)
          .map((parent) => {
            const children = availableCategories.filter(
              (cat) =>
                cat.parent &&
                String(cat.parent?._id || cat.parent) ===
                  String(parent._id)
            );

            const isOpen = !!openItems[parent.slug];
            const isActive = category === parent.slug;

            const hasActiveChild = children.some(
              (child) => child.slug === category
            );

            return (
              <div key={parent.slug} className="border-t border-gray-100">

                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setCategory(parent.slug);
                      setCategoryExpanded(false);
                    }}
                    className={`
                      flex-1 px-3 py-2 text-left text-[11px]
                      ${
                        isActive || hasActiveChild
                          ? "font-semibold text-blue-700"
                          : "text-gray-600 hover:bg-blue-50/50"
                      }
                    `}
                  >
                    {parent.name}
                  </button>

                  {isActive && (
                    <Check size={13} className="mr-2 text-blue-600" />
                  )}

                  {children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleItem(parent.slug)}
                      className="
                        mr-1 flex h-7 w-7 items-center
                        justify-center rounded-lg
                        text-gray-400 hover:bg-blue-50 hover:text-blue-600
                      "
                      aria-label={`Подкатегории: ${parent.name}`}
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* ПОДКАТЕГОРИИ */}
                {isOpen && children.length > 0 && (
                  <div className="border-t border-gray-100 bg-slate-50/70 py-1">
                    {children.map((child) => {
                      const active = category === child.slug;

                      return (
                        <button
                          key={child.slug}
                          type="button"
                          onClick={() => {
                            setCategory(child.slug);
                            setCategoryExpanded(false);
                          }}
                          className={`
                            flex w-full items-center justify-between
                            px-4 py-1.5 pl-7 text-left text-[10px]
                            ${
                              active
                                ? "bg-blue-50 font-semibold text-blue-700"
                                : "text-gray-600 hover:bg-blue-50/60"
                            }
                          `}
                        >
                          {child.name}
                          {active && (
                            <Check size={12} className="text-blue-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    )}
  </div>
</FilterSection>


      {/* ЦЕНА */}
      <FilterSection title="Цена, BYN" icon={Wallet}>
        <div className="grid grid-cols-2 gap-2">
          <label className="min-w-0">
            <span className="mb-1 block text-[10px] text-gray-400">
              От
            </span>
            <input
              type="number"
              name="priceFrom"
              min="0"
              value={priceFrom}
              onChange={(e) => setPriceFrom(e.target.value)}
              className={fieldClass}
              placeholder="0"
            />
          </label>

          <label className="min-w-0">
            <span className="mb-1 block text-[10px] text-gray-400">
              До
            </span>
            <input
              type="number"
              name="priceTo"
              min="0"
              value={priceTo}
              onChange={(e) => setPriceTo(e.target.value)}
              className={fieldClass}
              placeholder="Любая"
            />
          </label>
        </div>
      </FilterSection>

      {/* СОСТОЯНИЕ */}
      <FilterSection title="Состояние" icon={Package}>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { value: "", label: "Любое" },
            { value: "new", label: "Новое" },
            { value: "used", label: "Б/У" },
          ].map((item) => (
            <FilterButton
              key={item.value}
              active={condition === item.value}
              onClick={() => setCondition(item.value)}
            >
              {item.label}
            </FilterButton>
          ))}
        </div>
      </FilterSection>

      {/* ПРОДАВЕЦ */}
      <FilterSection title="Продавец" icon={UserRound}>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { value: "", label: "Все" },
            { value: "private", label: "Частное" },
            { value: "company", label: "Компания" },
          ].map((item) => (
            <FilterButton
              key={item.value}
              active={sellerType === item.value}
              onClick={() => setSellerType(item.value)}
            >
              {item.label}
            </FilterButton>
          ))}
        </div>
      </FilterSection>

      {/* СБРОС */}
      <button
        type="button"
        onClick={resetFilters}
        className="
          flex w-full items-center justify-center gap-2
          rounded-xl border border-blue-100
          bg-blue-50/60 py-3 text-xs font-semibold
          text-blue-700 transition-all
          hover:border-blue-200 hover:bg-blue-100
          active:scale-[0.98]
        "
      >
        <RotateCcw size={14} />
        Сбросить фильтры
      </button>
    </div>
  );

  return (
    <>
      {/* МОБИЛЬНАЯ КНОПКА */}
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="
            flex w-full items-center justify-center gap-2
            rounded-xl border border-blue-100
            bg-white px-4 py-3
            text-sm font-semibold text-blue-700
            shadow-sm transition-all
            hover:border-blue-300 hover:bg-blue-50
          "
        >
          <SlidersHorizontal size={17} />
          Фильтры
          <span className="ml-1 rounded-lg bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
            {totalListings}
          </span>
        </button>
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:block bg-transparent p-1">
        <div className="mb-5 flex items-center gap-2 border-b border-blue-50 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <SlidersHorizontal size={17} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Фильтры
            </h2>
            <p className="text-[10px] text-gray-400">
              Найдите нужное объявление
            </p>
          </div>
        </div>

        {renderFiltersContent()}
      </aside>

      {/* MOBILE MODAL */}
      {open && (
        <div
          className="
            fixed inset-0 z-100
            flex items-end justify-center
            bg-gray-950/50 backdrop-blur-[2px]
            lg:hidden
          "
          onClick={() => setOpen(false)}
        >
          <div
            className="
              flex max-h-[90dvh] w-full max-w-lg
              flex-col overflow-hidden
              rounded-t-3xl border border-blue-100
              bg-white shadow-2xl
              animate-in slide-in-from-bottom duration-200
            "
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-blue-50 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <SlidersHorizontal size={19} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Фильтры
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Настройте параметры поиска
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть фильтры"
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-xl bg-gray-50 text-gray-500
                  transition hover:bg-gray-100 hover:text-gray-900
                "
              >
                <X size={18} />
              </button>
            </div>

            {/* CONTENT */}
            <div className="overflow-y-auto overscroll-contain p-5">
              {renderFiltersContent()}
            </div>

            {/* FOOTER */}
            <div className="border-t border-blue-50 bg-white p-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="
                  flex w-full items-center justify-center gap-2
                  rounded-xl bg-blue-600 py-3.5
                  text-sm font-bold text-white
                  shadow-lg shadow-blue-600/20
                  transition-all hover:bg-blue-700
                  active:scale-[0.98]
                "
              >
                Показать объявления
                <span className="rounded-lg bg-white/20 px-2 py-0.5 text-xs">
                  {totalListings}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
