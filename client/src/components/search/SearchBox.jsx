
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, MapPin } from "lucide-react";
import { useListingStore } from "../../store/listingStore";

export default function SearchBox() {
  const { search, setSearch, listings } = useListingStore();

  const [value, setValue] = useState(search || "");
  const [show, setShow] = useState(false);

  const boxRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    setValue(search || "");
  }, [search]);

  // Закрытие подсказок при клике вне поиска
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        boxRef.current &&
        !boxRef.current.contains(event.target)
      ) {
        setShow(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // Поиск подсказок
  const suggestions = useMemo(() => {
    const query = value.trim().toLocaleLowerCase("ru");

    if (query.length < 2 || !Array.isArray(listings)) {
      return [];
    }

    return listings
      .filter((item) =>
        item?.title?.toLocaleLowerCase("ru").includes(query)
      )
      .slice(0, 5);
  }, [value, listings]);

  // Переход к объявлениям
  const goToListings = (query) => {
    setSearch(query.trim());
    setShow(false);

    if (location.pathname !== "/") {
      navigate("/");
      return;
    }

    requestAnimationFrame(() => {
      document.getElementById("fresh-listings")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    goToListings(value);
  };

  const selectSuggestion = (title) => {
    setValue(title);
    goToListings(title);
  };

  // Очистка поиска
  const clearSearch = () => {
    setValue("");
    setSearch("");
    setShow(false);
  };

  return (
    <form
      ref={boxRef}
      onSubmit={handleSubmit}
      className={`
  relative z-50 w-full min-w-0
  ${!isHomePage ? "hidden lg:block" : "block"}
`}
    >
      {/* ОСНОВНОЕ ПОЛЕ ПОИСКА */}
      <div
        className="
          group relative flex h-11 min-w-0 items-center gap-2
          overflow-hidden rounded-xl
          border border-white/30
          bg-white
          px-3
          shadow-sm
          transition-all duration-200
          hover:border-blue-200
          focus-within:border-blue-300
          focus-within:shadow-[0_0_0_3px_rgba(147,197,253,0.25)]
        "
      >
        <Search
          size={18}
          strokeWidth={2.2}
          className="shrink-0 text-slate-400"
        />

        <input
          id="header-search"
          name="search"
          type="search"
          value={value}
          onFocus={() => setShow(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setShow(true);
          }}
          placeholder="Поиск объявлений..."
          aria-label="Поиск объявлений"
          autoComplete="off"
          className="
            h-full min-w-0 flex-1
            appearance-none bg-transparent
            text-[13px] font-medium text-slate-900
            outline-none
            placeholder:text-slate-400
            [&::-webkit-search-cancel-button]:hidden
            [&::-webkit-search-decoration]:hidden
            [&::-webkit-search-results-button]:hidden
            [&::-webkit-search-results-decoration]:hidden
          "
        />

        {/* ОЧИСТКА */}
        {value && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Очистить поиск"
            className="
              shrink-0 rounded-lg p-1.5
              text-slate-400
              transition-all duration-200
              hover:bg-slate-100
              hover:text-slate-700
            "
          >
            <X size={15} />
          </button>
        )}

        {/* КНОПКА ПОИСКА */}
        <button
          type="submit"
          aria-label="Найти объявления"
          className="
            flex h-8 w-9 shrink-0
            items-center justify-center
            rounded-lg
            bg-linear-to-r
            from-[#173d80] to-[#2563eb]
            text-white shadow-sm
            transition-all duration-200
            hover:shadow-md hover:brightness-110
            active:scale-95
          "
        >
          <Search size={16} strokeWidth={2.5} />
        </button>
      </div>

      {/* ВЫПАДАЮЩИЕ ПОДСКАЗКИ */}
      {show && suggestions.length > 0 && (
        <div
          className="
            absolute left-0 right-0 top-full z-9999
            mt-2 max-h-80 overflow-y-auto
            overscroll-contain
            rounded-2xl
            border border-blue-100
            bg-white
            p-1.5
            text-slate-800
            shadow-[0_12px_40px_rgba(15,35,80,0.20)]
            animate-in fade-in slide-in-from-top-1 duration-150
          "
        >
          {/* ЗАГОЛОВОК */}
          <div className="
            flex items-center justify-between
            px-3 py-2
          ">
            <span className="
              text-[10px] font-bold
              uppercase tracking-wider
              text-slate-400
            ">
              Найденные объявления
            </span>

            <span className="
              rounded-full bg-blue-50
              px-2 py-0.5
              text-[10px] font-bold text-blue-700
            ">
              {suggestions.length}
            </span>
          </div>

          {/* СПИСОК */}
          {suggestions.map((item) => (
            <button
              key={item._id}
              type="button"
              onClick={() => selectSuggestion(item.title)}
              className="
                group/item flex w-full min-w-0
                items-center gap-3
                rounded-xl
                border border-transparent
                px-3 py-2.5 text-left
                transition-all duration-200
                hover:border-blue-100
                hover:bg-linear-to-r
                hover:from-blue-50
                hover:to-indigo-50/70
              "
            >
              <div className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-xl
                bg-linear-to-br
                from-blue-100 to-indigo-100
                text-blue-700
                transition-transform duration-200
                group-hover/item:scale-105
              ">
                <Search size={16} strokeWidth={2.2} />
              </div>

              <span className="min-w-0 flex-1">
                <span className="
                  block truncate
                  text-[13px] font-semibold
                  text-slate-800
                  transition-colors
                  group-hover/item:text-blue-800
                ">
                  {item.title}
                </span>

                {(item.city || item.region) && (
                  <span className="
                    mt-1 flex items-center gap-1
                    truncate text-[11px]
                    text-slate-400
                  ">
                    <MapPin size={11} className="shrink-0" />

                    {[item.city, item.region]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                )}
              </span>

              <ArrowRight
                size={16}
                className="
                  shrink-0 text-slate-300
                  transition-all duration-200
                  group-hover/item:translate-x-1
                  group-hover/item:text-blue-600
                "
              />
            </button>
          ))}

          {/* НИЖНЯЯ ПОДПИСЬ */}
          <div className="
            mt-1 border-t border-slate-100
            px-3 py-2
            text-center
            text-[10px] font-medium
            text-slate-400
          ">
            Нажмите на объявление, чтобы перейти к поиску
          </div>
        </div>
      )}
    </form>
  );
}
