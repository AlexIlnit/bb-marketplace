import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";


import MainLayout from "../../layouts/MainLayout";
import ListingCard from "../../components/listing/ListingCard";
import { useListingStore } from "../../store/listingStore";
import { useCategoryStore } from "../../store/categoryStore";
import { categoryImages } from "../../data/categoryImages";
import { getCategoryData } from "../../data/categoryData";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import { sanitizeSeoHtml } from "../../utils/sanitizeSeoHtml";

export default function CategoryPage() {

  const { settings } = useSiteSettingsStore();

  const siteName = settings?.siteName || "ZEO";
  const domain =
  settings?.domain?.trim()?.replace(/\/+$/, "") ||
  "https://zeo.by";

  const categoryData = useMemo(
  () => getCategoryData(siteName),
  [siteName]
  );
  const { slug } = useParams();
  const navigate = useNavigate();

  const [sort, setSort] = useState("new");
  const [categorySearch, setCategorySearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const listingSectionRef = useRef(null);

  const {
    categories,
    fetchCategories,
    loading: categoriesLoading,
  } = useCategoryStore();

  const {
    listings,
    fetchListings,
    setCategory,
  } = useListingStore();

  /*
   * ==========================================
   * ЗАГРУЗКА КАТЕГОРИЙ ИЗ MONGODB
   * ==========================================
   */

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /*
   * ==========================================
   * СТАТИЧЕСКИЕ ДАННЫЕ
   *
   * Используются для старых категорий:
   * SEO, описание, советы, FAQ и т.д.
   * ==========================================
   */

  const staticCategory = categoryData[slug] || null;

  /*
   * ==========================================
   * ТЕКУЩАЯ КАТЕГОРИЯ ИЗ MONGODB
   * ==========================================
   */

  const mongoCategory = useMemo(() => {
    return categories.find(
      (category) =>
        String(category.slug || "").toLowerCase() ===
        String(slug || "").toLowerCase()
    );
  }, [categories, slug]);

  /*
   * ==========================================
   * ПОДКАТЕГОРИИ ИЗ MONGODB
   * ==========================================
   */

  const mongoSubcategories = useMemo(() => {
    if (!mongoCategory?._id) return [];

    return categories.filter((category) => {
      const parentId =
        category.parent?._id ||
        category.parent;

      return (
        parentId &&
        String(parentId) === String(mongoCategory._id)
      );
    });
  }, [categories, mongoCategory]);

  /*
   * ==========================================
   * ФИНАЛЬНАЯ КАТЕГОРИЯ
   *
   * MongoDB имеет приоритет.
   * categoryData используется как дополнение
   * для старых категорий.
   * ==========================================
   */

  const currentCategory = useMemo(() => {
    /*
     * Если категории нет ни в MongoDB,
     * ни в categoryData — действительно не существует.
     */
    if (!mongoCategory && !staticCategory) {
      return null;
    }

    /*
     * Если категория есть в MongoDB —
     * берём её как основную.
     */
    if (mongoCategory) {
      return {
        ...staticCategory,

        /*
         * Данные MongoDB
         */
        ...mongoCategory,

        /*
         * Унифицированные названия
         */
        title:
          mongoCategory.name ||
          staticCategory?.title ||
          slug,

        shortTitle:
          staticCategory?.shortTitle ||
          mongoCategory.name ||
          slug,

        description:
          staticCategory?.description ||
          `Объявления в категории «${mongoCategory.name}».`,

seoTitle:
  staticCategory?.seoTitle ||
  `${mongoCategory.name} — объявления на ${siteName}`,

seoDescription:
  staticCategory?.seoDescription ||
  `Объявления в категории «${mongoCategory.name}» на ${siteName}. Покупайте и продавайте товары и услуги.`,

seoText:
  mongoCategory.seoText?.trim() ||
  staticCategory?.seoText ||
  `На ${siteName} вы можете найти объявления в категории «${mongoCategory.name}». Просматривайте предложения, сравнивайте цены и связывайтесь с продавцами напрямую.`,

        gradient:
          staticCategory?.gradient ||
          "from-blue-600 via-indigo-600 to-violet-700",

        icon:
          mongoCategory.icon ||
          staticCategory?.icon ||
          "📦",

        /*
         * Картинка MongoDB имеет приоритет.
         */
        image:
          mongoCategory.image ||
          categoryImages[slug] ||
          null,

        /*
         * Для старых категорий сохраняем советы и FAQ.
         */
        tips:
          staticCategory?.tips || [],

        sellerTips:
          staticCategory?.sellerTips || [],

        faq:
          staticCategory?.faq || [],

        /*
         * Подкатегории теперь берём из MongoDB.
         */
        subcategories:
          mongoSubcategories.length > 0
            ? mongoSubcategories
            : staticCategory?.subcategories || [],
      };
    }

    /*
     * ==========================================
     * FALLBACK ДЛЯ СТАРЫХ СТАТИЧЕСКИХ КАТЕГОРИЙ
     * ==========================================
     */

    return {
      ...staticCategory,
      title:
        staticCategory.title || slug,

      shortTitle:
        staticCategory.shortTitle ||
        staticCategory.title ||
        slug,

      description:
        staticCategory.description ||
        `Объявления в категории «${slug}».`,

      seoTitle:
  staticCategory.seoTitle ||
  `${staticCategory.title || slug} — ${siteName}`,

seoDescription:
  staticCategory.seoDescription ||
  `Объявления в категории «${staticCategory.title || slug}» на ${siteName}.`,

seoText:
  staticCategory.seoText ||
  `Объявления в категории «${staticCategory.title || slug}» на ${siteName}.`,

      gradient:
        staticCategory.gradient ||
        "from-blue-600 via-indigo-600 to-violet-700",

      icon:
        staticCategory.icon ||
        "📦",

      image:
        categoryImages[slug] ||
        null,

      subcategories:
        staticCategory.subcategories || [],

      tips:
        staticCategory.tips || [],

      sellerTips:
        staticCategory.sellerTips || [],

      faq:
        staticCategory.faq || [],
    };
  }, [
    mongoCategory,
    staticCategory,
    mongoSubcategories,
    slug,
  ]);

  /*
   * ==========================================
   * КАРТИНКА КАТЕГОРИИ
   * ==========================================
   */

  const categoryImage =
    currentCategory?.image ||
    categoryImages[slug] ||
    null;

  /*
   * ==========================================
   * ЗАГРУЗКА ОБЪЯВЛЕНИЙ
   * ==========================================
   */

  useEffect(() => {
    if (!currentCategory) return;

    setCategory(slug);
    fetchListings(1);
  }, [
    slug,
    currentCategory,
    setCategory,
    fetchListings,
  ]);

  /*
   * ==========================================
   * ФИЛЬТРАЦИЯ И СОРТИРОВКА
   * ==========================================
   */

  const filteredListings = useMemo(() => {
    let result = [...listings];

    if (categorySearch.trim()) {
      const query =
        categorySearch.trim().toLowerCase();

      result = result.filter((listing) =>
        listing.title
          ?.toLowerCase()
          .includes(query)
      );
    }

    if (sort === "priceAsc") {
      result.sort(
        (a, b) =>
          Number(a.price || 0) -
          Number(b.price || 0)
      );
    }

    if (sort === "priceDesc") {
      result.sort(
        (a, b) =>
          Number(b.price || 0) -
          Number(a.price || 0)
      );
    }

    return result;
  }, [
    listings,
    categorySearch,
    sort,
  ]);

  /*
   * ==========================================
   * ЗАГРУЗКА
   * ==========================================
   */

  if (
    categoriesLoading &&
    categories.length === 0
  ) {
    return (
      <MainLayout>
        <div className="py-20 text-center">
          <div className="text-4xl animate-pulse">
            📂
          </div>

          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Загружаем категорию...
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Подготавливаем объявления и разделы
          </p>
        </div>
      </MainLayout>
    );
  }

  /*
   * ==========================================
   * КАТЕГОРИЯ НЕ НАЙДЕНА
   * ==========================================
   */

  if (!currentCategory) {
    const canonicalUrl =
      `${domain}/category/${slug}`;

    return (
      <>
        <Helmet>
          <title>
            Категория не найдена — {siteName}
          </title>

          <meta
            name="description"
            content={`Запрашиваемая категория не найдена. Перейдите на главную страницу ${siteName} и найдите нужные объявления.`}
          />

          <meta
            name="robots"
            content="noindex, follow"
          />

          <link
            rel="canonical"
            href={canonicalUrl}
          />

          <meta
            property="og:type"
            content="website"
          />

          <meta
  property="og:title"
  content={`Категория не найдена — ${siteName}`}
/>

         <meta
  property="og:description"
  content={`Запрашиваемая категория не найдена. Перейдите на главную страницу ${siteName}.`}
/>

          <meta
            property="og:url"
            content={canonicalUrl}
          />

         <meta
  property="og:site_name"
  content={siteName}
/>
          <meta
            property="og:locale"
            content="ru_RU"
          />

          <meta
            name="twitter:card"
            content="summary"
          />

          <meta
  name="twitter:title"
  content={`Категория не найдена — ${siteName}`}
/>

          <meta
            name="twitter:description"
            content="Запрашиваемая категория не найдена."
          />
        </Helmet>

        <MainLayout>
          <div className="py-20 text-center">

            <div className="text-6xl">
              🔎
            </div>

            <h1 className="mt-5 text-3xl font-bold text-slate-800">
              Категория не найдена
            </h1>

            <p className="mt-2 text-slate-500">
              Возможно, ссылка устарела или такой категории больше нет.
            </p>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="
                mt-6
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-blue-600
                px-5
                py-3
                font-semibold
                text-white
                transition
                hover:bg-blue-700
              "
            >
              <ArrowLeft size={18} />
              Вернуться на главную
            </button>

          </div>
        </MainLayout>
      </>
    );
  }

  /*
   * ==========================================
   * SEO
   * ==========================================
   */

  const canonicalUrl =
    `${domain}/category/${slug}`;

  return (
    <>
      <Helmet>

        <title>
          {currentCategory.seoTitle}
        </title>

        <meta
          name="description"
          content={currentCategory.seoDescription}
        />

        <link
          rel="canonical"
          href={canonicalUrl}
        />

        <meta
          property="og:type"
          content="website"
        />

        <meta
          property="og:title"
          content={currentCategory.seoTitle}
        />

        <meta
          property="og:description"
          content={currentCategory.seoDescription}
        />

        <meta
          property="og:url"
          content={canonicalUrl}
        />

       <meta
  property="og:site_name"
  content={siteName}
/>

        <meta
          property="og:locale"
          content="ru_RU"
        />

        <meta
          name="twitter:card"
          content="summary"
        />

        <meta
          name="twitter:title"
          content={currentCategory.seoTitle}
        />

        <meta
          name="twitter:description"
          content={currentCategory.seoDescription}
        />

      </Helmet>

      <MainLayout>

        {/* ==========================================
            ХЛЕБНЫЕ КРОШКИ
        ========================================== */}

        <div className="mt-4 mb-4 flex items-center gap-2 text-sm">

          <button
            type="button"
            onClick={() => navigate("/")}
            className="
              text-slate-500
              transition
              hover:text-blue-600
            "
          >
            Главная
          </button>

          <span className="text-slate-300">
            /
          </span>

          <span className="font-medium text-slate-800">
            {currentCategory.title}
          </span>

        </div>


        {/* ==========================================
            HERO CATEGORY
        ========================================== */}

        <section
          className="
            relative
            min-h-105
            overflow-hidden
            rounded-3xl
            bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
            text-white
            shadow-xl
            md:min-h-115
          "
        >

          {/* ФОТО */}

          {categoryImage ? (
            <img
              src={categoryImage}
              alt=""
              aria-hidden="true"
              className="
                absolute
                inset-0
                h-full
                w-full
                object-cover
                scale-105
                transition-transform
                duration-700
              "
              loading="eager"
            />
          ) : (
            <div
              className={`
                absolute
                inset-0
                bg-linear-to-br
                ${currentCategory.gradient}
              `}
            />
          )}

          {/* ГРАДИЕНТ */}

          <div
            className="
              absolute
              inset-0
              bg-linear-to-r
              from-slate-950/65
              via-slate-950/35
              to-transparent
            "
          />

          {/* НИЖНЕЕ ЗАТЕМНЕНИЕ */}

          <div
            className="
              absolute
              inset-x-0
              bottom-0
              h-56
              bg-linear-to-t
              from-slate-950/45
              to-transparent
            "
          />

          {/* ДЕКОР */}

          <div
            className="
              absolute
              -right-24
              -top-24
              h-80
              w-80
              rounded-full
              bg-white/10
              blur-3xl
            "
          />

          <div
            className="
              absolute
              bottom-0
              left-1/3
              h-64
              w-64
              rounded-full
              bg-blue-400/10
              blur-3xl
            "
          />

          {/* КОНТЕНТ */}

          <div
            className="
              relative
              z-10
              flex
              min-h-105
              flex-col
              justify-center
              px-6
              py-10
              md:min-h-115
              md:px-10
              md:py-12
            "
          >

            <div className="max-w-3xl">

              {/* БЕЙДЖ */}

              <div
                className="
                  inline-flex
                  items-center
                  gap-3
                  rounded-full
                  border
                  border-white/20
                  bg-white/10
                  px-3
                  py-2
                  text-sm
                  font-medium
                  shadow-lg
                  backdrop-blur-md
                "
              >

                {/* <span
                  className="
                    flex
                    h-11
                    w-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-white/20
                    bg-white/15
                    text-2xl
                    shadow-inner
                    backdrop-blur
                  "
                >
                  {currentCategory.icon}
                </span> */}

                <span className="pr-2">
                  Категория
                </span>

              </div>


              {/* ЗАГОЛОВОК */}

              <h1
                className="
                  mt-5
                  text-4xl
                  font-extrabold
                  leading-tight
                  tracking-tight
                  drop-shadow-xl
                  sm:text-5xl
                  md:text-6xl
                "
              >
                {currentCategory.title}
              </h1>


              {/* ОПИСАНИЕ */}

              <p
                className="
                  mt-4
                  max-w-2xl
                  text-sm
                  leading-6
                  text-white/85
                  drop-shadow-md
                  sm:text-base
                  md:text-lg
                  md:leading-7
                "
              >
                {currentCategory.description}
              </p>


              {/* СТАТИСТИКА */}

              <div
                className="
                  mt-5
                  flex
                  flex-wrap
                  items-center
                  gap-3
                "
              >

                <div
                  className="
                    inline-flex
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-white/15
                    bg-black/25
                    px-4
                    py-2.5
                    backdrop-blur-md
                  "
                >

                  <span
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-lg
                      bg-white/15
                      text-sm
                    "
                  >
                    📋
                  </span>

                  <div>

                    <div className="text-sm font-bold">
                      {filteredListings.length}
                    </div>

                    <div className="text-[11px] text-white/60">
                      объявлений
                    </div>

                  </div>

                </div>


                <div
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-white/15
                    bg-black/20
                    px-4
                    py-2.5
                    text-sm
                    font-medium
                    backdrop-blur-md
                  "
                >
                  📍 Рядом с вами
                </div>


                <div
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-white/15
                    bg-black/20
                    px-4
                    py-2.5
                    text-sm
                    font-medium
                    backdrop-blur-md
                  "
                >
                  🔥 Новые объявления
                </div>

              </div>


              {/* КНОПКИ */}

              <div
                className="
                  mt-7
                  flex
                  flex-col
                  gap-3
                  sm:flex-row
                "
              >

                <button
                  type="button"
                  onClick={() => {
                    listingSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }}
                  className="
                    inline-flex
                    h-12
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-white
                    px-6
                    font-bold
                    text-slate-900
                    shadow-xl
                    transition-all
                    hover:-translate-y-0.5
                    hover:bg-blue-50
                    hover:shadow-2xl
                  "
                >
                  Смотреть объявления

                  <ArrowRight size={18} />
                </button>


                <button
                  type="button"
                  onClick={() =>
                    navigate("/create-listing")
                  }
                  className="
                    inline-flex
                    h-12
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-white/25
                    bg-white/10
                    px-6
                    font-bold
                    text-white
                    backdrop-blur-md
                    transition-all
                    hover:-translate-y-0.5
                    hover:bg-white/20
                  "
                >
                  <Plus size={18} />
                  Разместить объявление
                </button>

              </div>

            </div>

          </div>

        </section>


        {/* ==========================================
            ПОДКАТЕГОРИИ
        ========================================== */}

        {currentCategory.subcategories?.length > 0 && (
          <section className="mt-6">

            <div className="mb-4">

              <h2
                className="
                  text-xl
                  font-bold
                  text-slate-800
                  md:text-2xl
                "
              >
                Популярные разделы
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Быстро найдите нужный раздел
              </p>

            </div>


            <div
              className="
                grid
                grid-cols-2
                gap-3
                sm:grid-cols-3
                lg:grid-cols-5
              "
            >

              {currentCategory.subcategories.map(
                (subcategory, index) => {

                  /*
                   * Сначала картинка из MongoDB,
                   * потом локальная картинка.
                   */

                  const subcategoryImage =
                    subcategory.image ||
                    categoryImages[subcategory.slug] ||
                    null;

                  return (
                    <button
                      key={
                        subcategory._id ||
                        subcategory.slug
                      }
                      type="button"
                      onClick={() =>
                        navigate(
                          `/category/${slug}/${subcategory.slug}`
                        )
                      }
                      className="
                        group
                        relative
                        min-h-36
                        overflow-hidden
                        rounded-2xl
                        border
                        border-slate-100
                        bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
                        text-left
                        shadow-sm
                        transition-all
                        duration-300
                        hover:-translate-y-1
                        hover:shadow-lg
                      "
                    >

                      {/* ФОТО */}

                      {subcategoryImage ? (
                        <img
                          src={subcategoryImage}
                          alt={subcategory.name}
                          className="
                            absolute
                            inset-0
                            h-full
                            w-full
                            object-cover
                            transition-transform
                            duration-500
                            group-hover:scale-110
                          "
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="
                            absolute
                            inset-0
                            bg-linear-to-br
                            from-blue-600
                            to-indigo-700
                          "
                        />
                      )}


                      {/* ЗАТЕМНЕНИЕ */}

                      <div
                        className="
                          absolute
                          inset-0
                          bg-linear-to-t
                          from-black/75
                          via-black/30
                          to-black/10
                        "
                      />


                      {/* КОНТЕНТ */}

                      <div
                        className="
                          relative
                          z-10
                          flex
                          min-h-36
                          flex-col
                          justify-between
                          p-4
                        "
                      >

                        <div
                          className="
                            flex
                            h-8
                            w-8
                            items-center
                            justify-center
                            rounded-lg
                            bg-white/15
                            text-xs
                            font-bold
                            text-white
                            backdrop-blur-md
                            ring-1
                            ring-white/20
                          "
                        >
                          {String(index + 1).padStart(2, "0")}
                        </div>


                        <div
                          className="
                            flex
                            items-end
                            justify-between
                            gap-2
                          "
                        >

                          <div
                            className="
                              text-sm
                              font-bold
                              leading-5
                              text-white
                              drop-shadow-lg
                            "
                          >
                            {subcategory.name}
                          </div>

                          <div
                            className="
                              flex
                              h-8
                              w-8
                              shrink-0
                              items-center
                              justify-center
                              rounded-lg
                              bg-white/15
                              text-white
                              backdrop-blur-md
                              transition-all
                              duration-300
                              group-hover:bg-white/25
                            "
                          >
                            <ArrowRight
                              size={16}
                              className="
                                transition-transform
                                duration-300
                                group-hover:translate-x-1
                              "
                            />
                          </div>

                        </div>

                      </div>

                    </button>
                  );
                }
              )}

            </div>

          </section>
        )}


        {/* ==========================================
            ПОЛЕЗНАЯ ИНФОРМАЦИЯ
        ========================================== */}

        {(currentCategory.tips?.length > 0 ||
          currentCategory.sellerTips?.length > 0) && (

          <section className="mt-8">

            <div
              className="
                grid
                grid-cols-1
                gap-5
                lg:grid-cols-2
              "
            >

              {/* ПОКУПАТЕЛЮ */}

              {currentCategory.tips?.length > 0 && (
                <div
                  className="
                    rounded-3xl
                    border
                    border-slate-100
                    bg-white
                    p-6
                    shadow-sm
                  "
                >

                  <div className="flex items-center gap-3">

                    <div
                      className="
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-xl
                        bg-blue-50
                        text-xl
                        text-blue-600
                      "
                    >
                      🛡️
                    </div>

                    <div>

                      <h2 className="text-lg font-bold text-slate-800">
                        Советы покупателю
                      </h2>

                      <p className="mt-0.5 text-xs text-slate-500">
                        Как сделать покупку безопаснее
                      </p>

                    </div>

                  </div>


                  <div className="mt-5 space-y-3">

                    {currentCategory.tips.map(
                      (tip, index) => (
                        <div
                          key={`${tip}-${index}`}
                          className="
                            flex
                            items-start
                            gap-3
                            text-sm
                            text-slate-600
                          "
                        >

                          <span
                            className="
                              mt-0.5
                              flex
                              h-6
                              w-6
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              bg-blue-50
                              text-xs
                              font-bold
                              text-blue-600
                            "
                          >
                            {index + 1}
                          </span>

                          <span>
                            {tip}
                          </span>

                        </div>
                      )
                    )}

                  </div>

                </div>
              )}


              {/* ПРОДАВЦУ */}

              {currentCategory.sellerTips?.length > 0 && (
                <div
                  className="
                    rounded-3xl
                    bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
                    p-6
                    text-white
                  "
                >

                  <div className="flex items-center gap-3">

                    <div
                      className="
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-xl
                        bg-white/10
                        text-xl
                      "
                    >
                      🚀
                    </div>

                    <div>

                      <h2 className="text-lg font-bold">
                        Советы продавцу
                      </h2>

                      <p className="mt-0.5 text-xs text-white">
                        Как получить больше откликов
                      </p>

                    </div>

                  </div>


                  <div className="mt-5 space-y-3">

                    {currentCategory.sellerTips.map(
                      (tip, index) => (
                        <div
                          key={`${tip}-${index}`}
                          className="
                            flex
                            items-start
                            gap-3
                            text-sm
                            text-white
                          "
                        >

                          <span
                            className="
                              mt-0.5
                              flex
                              h-6
                              w-6
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              bg-white/10
                              text-xs
                              font-bold
                            "
                          >
                            {index + 1}
                          </span>

                          <span>
                            {tip}
                          </span>

                        </div>
                      )
                    )}

                  </div>

                </div>
              )}

            </div>

          </section>
        )}


        {/* ==========================================
            ПОИСК В КАТЕГОРИИ
        ========================================== */}

        <section
          className="
            mt-6
            rounded-2xl
            border
            border-slate-100
            bg-white
            p-3
            shadow-sm
          "
        >

          <div
            className="
              flex
              flex-col
              gap-3
              lg:flex-row
            "
          >

            <div className="relative flex-1">

              <Search
                size={20}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                id="category-search"
                name="categorySearch"
                type="search"
                autoComplete="off"
                value={categorySearch}
                onChange={(e) =>
                  setCategorySearch(e.target.value)
                }
                placeholder={
                  `Поиск в категории «${currentCategory.title}»`
                }
                className="
                  h-12
                  w-full
                  rounded-xl
                  border
                  border-slate-200
                  bg-slate-50
                  pl-11
                  pr-4
                  outline-none
                  focus:border-blue-500
                  focus:bg-white
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </div>


            <button
              type="button"
              onClick={() =>
                setShowFilters(!showFilters)
              }
              className="
                flex
                h-12
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-slate-200
                bg-white
                px-4
                font-semibold
                text-slate-700
                lg:hidden
              "
            >
              <SlidersHorizontal size={18} />
              Фильтры
            </button>


            <button
              type="button"
              onClick={() =>
                navigate("/create-listing")
              }
              className="
                flex
                h-12
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-blue-600
                px-5
                font-bold
                text-white
                transition
                hover:-translate-y-0.5
                hover:bg-blue-700
              "
            >
              <Plus size={19} />
              Разместить
            </button>

          </div>

        </section>


        {/* ==========================================
            ОБЪЯВЛЕНИЯ
        ========================================== */}

        <section
          ref={listingSectionRef}
          className="mt-8 scroll-mt-6"
        >

          <div
            className="
              mb-5
              flex
              flex-col
              justify-between
              gap-4
              sm:flex-row
              sm:items-end
            "
          >

            <div>

              <div className="flex items-center gap-2">

                <h2
                  className="
                    text-2xl
                    font-bold
                    text-slate-800
                    md:text-3xl
                  "
                >
                  Объявления
                </h2>

                <span
                  className="
                    rounded-full
                    bg-blue-50
                    px-3
                    py-1
                    text-xs
                    font-semibold
                    text-blue-600
                  "
                >
                  {filteredListings.length}
                </span>

              </div>

              <p className="mt-1 text-sm text-slate-500">
                Свежие предложения в категории
              </p>

            </div>


            <div className="relative">

              <select
                id="category-sort"
                name="categorySort"
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value)
                }
                className="
                  h-11
                  appearance-none
                  rounded-xl
                  border
                  border-slate-200
                  bg-white
                  pl-4
                  pr-10
                  text-sm
                  font-medium
                  text-slate-700
                  outline-none
                  focus:border-blue-500
                "
              >

                <option value="new">
                  Сначала новые
                </option>

                <option value="priceAsc">
                  Сначала дешёвые
                </option>

                <option value="priceDesc">
                  Сначала дорогие
                </option>

              </select>

              <ChevronDown
                size={17}
                className="
                  pointer-events-none
                  absolute
                  right-3
                  top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

            </div>

          </div>


          <div
            className="
              grid
              grid-cols-1
              gap-5
              sm:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-4
            "
          >

            {filteredListings.map(
              (listing, index) => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  priority={index === 0}
                />
              )
            )}

          </div>


          {filteredListings.length === 0 && (

            <div
              className="
                mt-6
                rounded-3xl
                border
                border-dashed
                border-slate-200
                bg-white
                px-6
                py-16
                text-center
              "
            >

              <div className="text-6xl">
                🔎
              </div>

              <h3
                className="
                  mt-5
                  text-xl
                  font-bold
                  text-slate-800
                "
              >
                Объявлений пока нет
              </h3>

              <p
                className="
                  mt-2
                  text-sm
                  text-slate-500
                "
              >
                Попробуйте изменить параметры поиска
                или станьте первым продавцом.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/create-listing")
                }
                className="
                  mt-5
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-blue-600
                  px-5
                  py-3
                  font-semibold
                  text-white
                  hover:bg-blue-700
                "
              >
                <Plus size={18} />
                Разместить объявление
              </button>

            </div>

          )}

        </section>


        {/* ==========================================
            ПОЧЕМУ ZEO
        ========================================== */}

        <section className="mt-10">

          <div className="mb-6 text-center">

            <span
              className="
                text-sm
                font-semibold
                text-blue-600
              "
            >
              ПОЧЕМУ {siteName}
            </span>

            <h2
              className="
                mt-1
                text-2xl
                font-bold
                text-slate-800
                md:text-3xl
              "
            >
              Покупать и продавать проще
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Всё необходимое для удобных сделок в одном месте
            </p>

          </div>


          <div
            className="
              grid
              grid-cols-1
              gap-4
              sm:grid-cols-2
              lg:grid-cols-4
            "
          >

            {[
              {
                icon: "📍",
                title: "Рядом с вами",
                text: "Находите товары и услуги в своём городе",
              },
              {
                icon: "💬",
                title: "Прямой контакт",
                text: "Общайтесь с продавцами напрямую",
              },
              {
                icon: "🔎",
                title: "Удобный поиск",
                text: "Фильтры помогают быстро найти нужное",
              },
              {
                icon: "⚡",
                title: "Быстрые сделки",
                text: "Договаривайтесь о покупке напрямую",
              },
            ].map((item) => (

              <div
                key={item.title}
                className="
                  rounded-2xl
                  border
                  border-slate-100
                  bg-white
                  p-5
                  text-center
                "
              >

                <div className="text-3xl">
                  {item.icon}
                </div>

                <h3
                  className="
                    mt-3
                    font-bold
                    text-slate-800
                  "
                >
                  {item.title}
                </h3>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-slate-500
                  "
                >
                  {item.text}
                </p>

              </div>

            ))}

          </div>

        </section>


        {/* ==========================================
            CTA
        ========================================== */}

        <section
          className="
            mt-10
            mb-6
            overflow-hidden
            rounded-3xl
            bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
            px-6
            py-7
            md:px-8
          "
        >

          <div
            className="
              flex
              flex-col
              justify-between
              gap-5
              md:flex-row
              md:items-center
            "
          >

            <div>

              <div
                className="
                  text-sm
                  font-semibold
                  text-blue-400
                "
              >
                {siteName} доска объявлений
              </div>

              <h2
                className="
                  mt-1
                  text-xl
                  font-bold
                  text-white
                  md:text-2xl
                "
              >
                Не нашли то, что искали?
              </h2>

              <p className="mt-1 text-sm text-white">
                Разместите объявление и найдите покупателя.
              </p>

            </div>


            <button
              type="button"
              onClick={() =>
                navigate("/create-listing")
              }
              className="
                inline-flex
                shrink-0
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-white
                px-5
                py-3
                font-bold
                text-slate-900
                transition
                hover:bg-blue-50
              "
            >
              <Plus size={18} />
              Создать объявление
            </button>

          </div>

        </section>



{/* ==========================================
    SEO-КОНТЕНТ И FAQ — ZEO DESIGN
========================================== */}

{(
  currentCategory.seoText?.trim() ||
  currentCategory.faq?.length > 0
) && (
  <section className="mt-12 mb-10">

    {/* ======================================
        SEO-БЛОК
    ====================================== */}

    {currentCategory.seoText?.trim() && (
      <div className="
        relative
        overflow-hidden
        rounded-3xl
        border border-slate-200
        bg-white
        shadow-sm
      ">

        {/* ДЕКОРАТИВНЫЙ ФОН */}

        <div className="
          pointer-events-none
          absolute -right-24 -top-24
          h-80 w-80
          rounded-full
          bg-blue-100/70
          blur-3xl
        " />

        <div className="
          pointer-events-none
          absolute -bottom-24 -left-20
          h-72 w-72
          rounded-full
          bg-indigo-100/50
          blur-3xl
        " />

        {/* ШАПКА */}

        <div className="
          relative
          overflow-hidden
          bg-gradient-to-br
          from-[#101d3b]
          via-blue-900
          to-blue-700
          px-6 py-8
          text-white
          md:px-10 md:py-10
        ">

          {/* ДЕКОР */}

          <div className="
            pointer-events-none
            absolute right-10 top-5
            h-40 w-40
            rounded-full
            border border-white/10
            opacity-50
          " />

          <div className="
            pointer-events-none
            absolute right-20 top-14
            h-24 w-24
            rounded-full
            border border-white/10
          " />

          <div className="relative z-10">

            <div className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border border-white/20
              bg-white/10
              px-3.5 py-2
              text-xs
              font-semibold
              tracking-wide
              text-blue-100
              shadow-lg
              backdrop-blur-md
            ">
              <span className="
                flex h-6 w-6
                items-center justify-center
                rounded-lg
                bg-white/15
                text-sm
              ">
                ✦
              </span>

              ПОЛЕЗНАЯ ИНФОРМАЦИЯ
            </div>

            <h2 className="
              mt-5
              max-w-3xl
              text-2xl
              font-extrabold
              leading-tight
              tracking-tight
              md:text-3xl
            ">
              {currentCategory.shortTitle ||
                currentCategory.title}
            </h2>

            <p className="
              mt-3
              max-w-2xl
              text-sm
              leading-7
              text-blue-100/90
              md:text-base
            ">
              Подробная информация, полезные рекомендации
              и всё, что нужно знать о разделе на {siteName}.
            </p>

            <div className="
              mt-5
              flex items-center gap-2
              text-xs font-medium
              text-blue-200
            ">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-300" />
              Покупайте и продавайте с удобством на {siteName}
            </div>

          </div>
        </div>

        {/* SEO-ТЕКСТ */}

        <div className="
          relative
          px-5 py-7
          sm:px-8
          md:px-10 md:py-10
        ">

          <div className="
            mx-auto
            max-w-5xl
          ">

            <div
              className="seo-content
                text-[15px]
                leading-8
                text-slate-600
                [&_h1]:mb-5
                [&_h1]:mt-8
                [&_h1]:text-2xl
                [&_h1]:font-extrabold
                [&_h1]:leading-tight
                [&_h1]:text-slate-900
                [&_h2]:mb-4
                [&_h2]:mt-9
                [&_h2]:border-l-4
                [&_h2]:border-blue-600
                [&_h2]:pl-4
                [&_h2]:text-xl
                [&_h2]:font-bold
                [&_h2]:leading-snug
                [&_h2]:text-slate-800
                [&_h3]:mb-3
                [&_h3]:mt-7
                [&_h3]:text-lg
                [&_h3]:font-bold
                [&_h3]:text-slate-800
                [&_p]:mb-5
                [&_p]:leading-8
                [&_strong]:font-bold
                [&_strong]:text-slate-800
                [&_b]:font-bold
                [&_b]:text-slate-800
                [&_a]:font-semibold
                [&_a]:text-blue-600
                [&_a]:underline
                [&_a]:decoration-blue-200
                [&_a]:underline-offset-4
                [&_a:hover]:text-blue-800
                [&_ul]:mb-6
                [&_ul]:mt-3
                [&_ul]:list-disc
                [&_ul]:space-y-2
                [&_ul]:pl-6
                [&_ol]:mb-6
                [&_ol]:mt-3
                [&_ol]:list-decimal
                [&_ol]:space-y-2
                [&_ol]:pl-6
                [&_li]:pl-1
                [&_li::marker]:text-blue-500
                [&_blockquote]:my-6
                [&_blockquote]:rounded-r-xl
                [&_blockquote]:border-l-4
                [&_blockquote]:border-blue-500
                [&_blockquote]:bg-blue-50
                [&_blockquote]:px-5
                [&_blockquote]:py-4
                [&_blockquote]:text-slate-700
                [&_table]:my-6
                [&_table]:w-full
                [&_table]:border-collapse
                [&_table]:text-sm
                [&_th]:border
                [&_th]:border-slate-200
                [&_th]:bg-blue-50
                [&_th]:p-3
                [&_th]:text-left
                [&_th]:font-bold
                [&_th]:text-slate-800
                [&_td]:border
                [&_td]:border-slate-200
                [&_td]:p-3
                [&_hr]:my-8
                [&_hr]:border-slate-200
                [&_img]:my-6
                [&_img]:h-auto
                [&_img]:max-w-full
                [&_img]:rounded-2xl
              "
              dangerouslySetInnerHTML={{
                __html: sanitizeSeoHtml(
                  currentCategory.seoText
                ),
              }}
            />

          </div>
        </div>

        {/* НИЖНЯЯ ПОЛОСА */}

        <div className="
          flex flex-wrap
          items-center justify-between
          gap-3
          border-t border-slate-100
          bg-slate-50/80
          px-6 py-4
          md:px-10
        ">
          <span className="
            text-xs font-medium
            text-slate-500
          ">
            {siteName} — доска объявлений
          </span>

          <span className="
            inline-flex items-center gap-2
            text-xs font-semibold
            text-blue-700
          ">
            <span className="
              h-2 w-2 rounded-full
              bg-green-500
            " />
            Полезная информация
          </span>
        </div>

      </div>
    )}

    {/* ======================================
        FAQ
    ====================================== */}

    {currentCategory.faq?.length > 0 && (
      <div className="
        relative
        mt-8
        overflow-hidden
        rounded-3xl
        border border-slate-200
        bg-white
        shadow-sm
      ">

        {/* ШАПКА FAQ */}

        <div className="
          relative
          overflow-hidden
          bg-gradient-to-br
          from-[#101d3b]
          via-blue-900
          to-blue-700
          px-6 py-7
          text-white
          md:px-9 md:py-9
        ">

          <div className="
            pointer-events-none
            absolute -right-12 -top-20
            h-64 w-64
            rounded-full
            bg-blue-400/20
            blur-3xl
          " />

          <div className="relative z-10">

            <div className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border border-white/20
              bg-white/10
              px-3 py-1.5
              text-xs
              font-semibold
              text-blue-100
              backdrop-blur-md
            ">
              <span>💬</span>
              ПОМОЩЬ И ОТВЕТЫ
            </div>

            <div className="
              mt-4
              flex flex-col
              justify-between
              gap-4
              sm:flex-row
              sm:items-end
            ">

              <div>
                <h2 className="
                  text-2xl
                  font-extrabold
                  tracking-tight
                  md:text-3xl
                ">
                  Частые вопросы
                </h2>

                <p className="
                  mt-2
                  max-w-xl
                  text-sm
                  leading-6
                  text-blue-100/90
                ">
                  Ответы на популярные вопросы о категории
                  «{currentCategory.title}».
                </p>
              </div>

              <div className="
                inline-flex
                w-fit
                shrink-0
                items-center
                gap-2
                rounded-xl
                border border-white/15
                bg-white/10
                px-4 py-3
                backdrop-blur-md
              ">
                <span className="text-xl">❔</span>

                <div>
                  <div className="text-lg font-extrabold">
                    {currentCategory.faq.length}
                  </div>
                  <div className="text-[10px] text-blue-100">
                    вопросов
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* СПИСОК ВОПРОСОВ */}

        <div className="
          bg-gradient-to-b
          from-slate-50/80
          to-white
          p-4
          sm:p-6
          md:p-8
        ">

          <div className="
            grid
            grid-cols-1
            gap-3
            lg:grid-cols-2
          ">

            {currentCategory.faq.map((item, index) => (
              <details
                key={item.question || index}
                className="
                  group
                  overflow-hidden
                  rounded-2xl
                  border border-slate-200
                  bg-white
                  shadow-sm
                  transition-all
                  duration-300
                  hover:border-blue-200
                  hover:shadow-md
                  open:border-blue-300
                  open:bg-blue-50/40
                  open:shadow-md
                "
              >

                <summary className="
                  flex
                  min-h-20
                  cursor-pointer
                  list-none
                  items-center
                  gap-3
                  p-4
                  sm:p-5
                  [&::-webkit-details-marker]:hidden
                ">

                  {/* НОМЕР */}

                  <div className="
                    flex
                    h-10 w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-blue-50
                    text-sm
                    font-extrabold
                    text-blue-600
                    transition-all
                    duration-300
                    group-open:bg-blue-600
                    group-open:text-white
                  ">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  {/* ВОПРОС */}

                  <span className="
                    min-w-0
                    flex-1
                    text-sm
                    font-bold
                    leading-6
                    text-slate-800
                    transition-colors
                    group-hover:text-blue-700
                    group-open:text-blue-800
                  ">
                    {item.question}
                  </span>

                  {/* СТРЕЛКА */}

                  <div className="
                    flex
                    h-8 w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-slate-100
                    text-slate-500
                    transition-all
                    duration-300
                    group-hover:bg-blue-100
                    group-open:rotate-180
                    group-open:bg-blue-600
                    group-open:text-white
                  ">
                    <ChevronDown size={17} />
                  </div>

                </summary>

                {/* ОТВЕТ */}

                <div className="
                  px-5 pb-5
                  pl-[4.5rem]
                ">
                  <div className="
                    border-t border-slate-100
                    pt-4
                    text-sm
                    leading-7
                    text-slate-600
                  ">
                    {item.answer}
                  </div>
                </div>

              </details>
            ))}

          </div>

          {/* ПОДВАЛ FAQ */}

          <div className="
            mt-6
            flex flex-col
            items-center
            justify-center
            gap-2
            rounded-2xl
            border border-blue-100
            bg-blue-50/70
            px-5 py-5
            text-center
            sm:flex-row
            sm:text-left
          ">
            <span className="text-2xl">💡</span>

            <div>
              <div className="
                text-sm
                font-bold
                text-slate-800
              ">
                Остались вопросы?
              </div>

              <p className="
                mt-0.5
                text-xs
                leading-5
                text-slate-500
              ">
                Изучите объявления категории и свяжитесь
                с продавцом для уточнения деталей.
              </p>
            </div>
          </div>

        </div>

      </div>
    )}

  </section>
)}



        
        

      </MainLayout>
    </>
  );
}

