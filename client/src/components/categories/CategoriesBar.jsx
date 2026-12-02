import { useEffect, memo } from "react";
import { useCategoryStore } from "../../store/categoryStore";
import { useListingStore } from "../../store/listingStore";

function CategoriesBar() {
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore(
    (state) => state.fetchCategories
  );

  const activeCategory = useListingStore(
    (state) => state.category
  );
  const setCategory = useListingStore(
    (state) => state.setCategory
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return (
    <div className="mb-5 mt-5">
      <div className="w-full overflow-x-auto scrollbar-hide">
        <div className="flex gap-3 pr-4">

          {/* Все категории */}
          <button
            type="button"
            aria-label="Все категории"
            aria-pressed={!activeCategory}
            onClick={() => setCategory("")}
            className={`
              relative
              shrink-0
              w-28
              aspect-3/2
              overflow-hidden
              rounded-xl
              border-2
              bg-gray-100
              transition
              ${
                !activeCategory
                  ? "border-blue-500"
                  : "border-transparent"
              }
            `}
          >
            <img
              src="/categories/all.webp"
              alt="Все категории"
              loading="eager"
              decoding="async"
              className="
                absolute
                inset-0
                block
                w-full
                h-full
                max-w-none
                object-cover
                object-center
              "
            />
          </button>

          {/* Категории */}
          {categories
            .filter((cat) => !cat.parent)
            .map((cat) => {
              const isActive =
                activeCategory === cat.slug;

              return (
                <button
                  key={cat._id}
                  type="button"
                  aria-label={`Категория ${cat.name}`}
                  aria-pressed={isActive}
                  onClick={() =>
                    setCategory(
                      isActive ? "" : cat.slug
                    )
                  }
                  className={`
                    relative
                    shrink-0
                    w-28
                    aspect-3/2
                    overflow-hidden
                    rounded-xl
                    bg-gray-100
                    transition
                    ${
                      isActive
                        ? "border-2 border-blue-500"
                        : "border-2 border-transparent"
                    }
                  `}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="
                      absolute
                      inset-0
                      block
                      w-full
                      h-full
                      max-w-none
                      object-cover
                      object-center
                    "
                  />

                  {/* Затемнение */}
                  <div className="absolute inset-0 bg-black/40" />

                  {/* Название категории*/}
                  <div
                    className="
                      absolute
                      inset-0
                      z-10
                      flex
                      items-center
                      justify-center
                      px-2
                      text-center
                      text-sm
                      font-medium
                      leading-tight
                      text-white
                    "
                  >
                    {cat.name}
                  </div>
                </button>
              );
            })}

        </div>
      </div>
    </div>
  );
}

export default memo(CategoriesBar);