import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight } from "lucide-react";
import { useListingStore } from "../../store/listingStore";

export default function SearchBox() {
  const { search, setSearch, listings } = useListingStore();

  const [value, setValue] = useState(search || "");
  const [show, setShow] = useState(false);

  const boxRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setValue(search || "");
  }, [search]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setShow(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const suggestions = useMemo(() => {
    const query = value.trim().toLocaleLowerCase("ru");

    if (query.length < 2 || !Array.isArray(listings)) {
      return [];
    }

    return listings
      .filter((item) =>
        item?.title
          ?.toLocaleLowerCase("ru")
          .includes(query)
      )
      .slice(0, 5);
  }, [value, listings]);

  const goToListings = (query) => {
    setSearch(query.trim());
    setShow(false);

    if (location.pathname !== "/") {
      navigate("/");
      return;
    }

    requestAnimationFrame(() => {
      document
        .getElementById("fresh-listings")
        ?.scrollIntoView({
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

  const clearSearch = () => {
    setValue("");
    setSearch("");
    setShow(false);
  };

  return (
    <form
      ref={boxRef}
      onSubmit={handleSubmit}
      className="relative z-100 w-full min-w-0"
    >
      <div className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20">
        <Search
          size={19}
          className="shrink-0 text-slate-500"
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
    h-full
    min-w-0
    flex-1
    appearance-none
    bg-transparent
    text-sm
    text-slate-900
    outline-none
    placeholder:text-slate-400
    [&::-webkit-search-cancel-button]:hidden
    [&::-webkit-search-decoration]:hidden
    [&::-webkit-search-results-button]:hidden
    [&::-webkit-search-results-decoration]:hidden
  "
/>

        {value && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Очистить поиск"
            className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        )}

        <button
          type="submit"
          aria-label="Найти объявления"
          className="flex h-8 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 active:scale-95"
        >
          <Search size={17} />
        </button>
      </div>

      {show && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-9999 mt-2 max-h-80 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
          {suggestions.map((item) => (
            <button
              key={item._id}
              type="button"
              onClick={() => selectSuggestion(item.title)}
              className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-blue-50"
            >
              <Search
                size={15}
                className="shrink-0 text-slate-400"
              />

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {item.title}
                </span>

                <span className="mt-1 block truncate text-xs text-slate-500">
                  {[item.city, item.region]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>

              <ArrowRight
                size={15}
                className="shrink-0 text-slate-400"
              />
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
