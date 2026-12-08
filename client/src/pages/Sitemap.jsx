
import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";

import {
  Home,
  ShoppingBag,
  Sparkles,
  FileText,
  ChevronRight,
  ChevronDown,
  Map,
  FolderTree,
  Search,
  Package,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import {
  useCategoryStore,
  buildCategoryTree,
} from "../store/categoryStore";

// =====================================================
// СТАТИЧЕСКИЕ РАЗДЕЛЫ
// =====================================================

const sections = [
  {
    title: "Основные страницы",
    icon: Home,
    links: [
      {
        title: "Главная страница",
        path: "/",
        description: "Все объявления Беларуси",
      },
      {
        title: "Избранное",
        path: "/favorites",
        description: "Сохранённые объявления",
      },
      {
        title: "Создать объявление",
        path: "/create-listing",
        description: "Разместить своё предложение",
      },
    ],
  },
  {
    title: "Возможности ZEO",
    icon: Sparkles,
    links: [
      {
        title: "Клуб ZEO",
        path: "/club",
        description: "Общение и публикации сообщества",
      },
      {
        title: "Доверие",
        path: "/trust",
        description: "Репутация и безопасность",
      },
      {
        title: "Радар",
        path: "/radar",
        description: "Поиск интересных предложений",
      },
      {
        title: "Находка",
        path: "/find",
        description: "Интересные находки",
      },
      {
        title: "Ценопад",
        path: "/price-drop",
        description: "Предложения со сниженной ценой",
      },
    ],
  },
  {
    title: "Информация и документы",
    icon: FileText,
    links: [
      { title: "Правила сайта", path: "/rules" },
      { title: "Пользовательское соглашение", path: "/terms" },
      { title: "Политика конфиденциальности", path: "/privacy" },
      { title: "Обработка персональных данных", path: "/personal-data" },
      { title: "Публичная оферта", path: "/offer" },
      { title: "Авторские права", path: "/copyright" },
    ],
  },
];

// =====================================================
// СТАТИЧЕСКАЯ СЕКЦИЯ
// =====================================================

function SitemapSection({ section }) {
  const Icon = section.icon;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Icon size={22} />
        </div>

        <h2 className="text-lg font-bold text-slate-900">
          {section.title}
        </h2>
      </div>

      <div className="divide-y divide-slate-100">
        {section.links.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="group flex items-center justify-between gap-3 py-3 transition hover:text-blue-700"
          >
            <div className="min-w-0">
              <div className="font-semibold text-slate-800 group-hover:text-blue-700">
                {item.title}
              </div>

              {item.description && (
                <p className="mt-1 text-sm text-slate-500">
                  {item.description}
                </p>
              )}
            </div>

            <ChevronRight
              size={18}
              className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

// =====================================================
// ФИЛЬТРАЦИЯ ДЕРЕВА
// =====================================================

function filterCategoryTree(categories, search) {
  if (!search.trim()) return categories;

  const query = search.toLowerCase().trim();

  return categories.reduce((result, category) => {
    const children = filterCategoryTree(
      category.children || [],
      search
    );

    const matches = category.name
      ?.toLowerCase()
      .includes(query);

    if (matches || children.length > 0) {
      result.push({
        ...category,
        children,
      });
    }

    return result;
  }, []);
}

// =====================================================
// ПОДСЧЁТ КАТЕГОРИЙ
// =====================================================

function countCategories(categories = []) {
  return categories.reduce(
    (total, category) =>
      total + 1 + countCategories(category.children || []),
    0
  );
}

// =====================================================
// РЕКУРСИВНЫЙ ЭЛЕМЕНТ КАТЕГОРИИ
// =====================================================

function CategoryItem({ category, depth = 0 }) {
  const [expanded, setExpanded] = useState(true);

  const hasChildren = category.children?.length > 0;

  const categoryUrl = category.slug
    ? `/category/${category.slug}`
    : "/";

  return (
    <div className="min-w-0">
      <div
        className="group flex items-center gap-2 rounded-xl py-2 transition hover:bg-blue-50/70"
        style={{
          paddingLeft: `${Math.min(depth, 8) * 20 + 8}px`,
          paddingRight: "8px",
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-label={
              expanded
                ? "Свернуть подкатегории"
                : "Развернуть подкатегории"
            }
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-100 hover:text-blue-700"
          >
            {expanded ? (
              <ChevronDown size={17} />
            ) : (
              <ChevronRight size={17} />
            )}
          </button>
        ) : (
          <div className="h-7 w-7 shrink-0" />
        )}

        <Link
          to={categoryUrl}
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <FolderTree
            size={17}
            className="shrink-0 text-blue-600"
          />

          <span className="min-w-0 truncate text-sm font-medium text-slate-800 transition group-hover:text-blue-700">
            {category.name}
          </span>

          {Number(category.listingsCount) > 0 && (
            <span className="ml-auto shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
              {category.listingsCount.toLocaleString("ru-RU")}
            </span>
          )}
        </Link>
      </div>

      {hasChildren && expanded && (
        <div className="border-l border-slate-100">
          {category.children.map((child) => (
            <CategoryItem
              key={child._id}
              category={child}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// =====================================================
// КАТАЛОГ MONGODB
// =====================================================

function DynamicCategoryCatalog() {
  const categories = useCategoryStore(
    (state) => state.categories
  );

  const loading = useCategoryStore(
    (state) => state.loading
  );

  const error = useCategoryStore(
    (state) => state.error
  );

  const fetchCategories = useCategoryStore(
    (state) => state.fetchCategories
  );

  const refreshCategories = useCategoryStore(
    (state) => state.refreshCategories
  );

  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const tree = useMemo(
    () => buildCategoryTree(categories),
    [categories]
  );

  const filteredTree = useMemo(
    () => filterCategoryTree(tree, search),
    [tree, search]
  );

  const totalCategories = useMemo(
    () => countCategories(tree),
    [tree]
  );

  const totalListings = useMemo(
    () =>
      categories.reduce(
        (total, category) =>
          total + (Number(category.listingsCount) || 0),
        0
      ),
    [categories]
  );

  return (
    <section
      id="catalog"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Заголовок */}

      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <ShoppingBag size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Каталог ZEO
              </h2>

              <p className="text-sm text-slate-500">
                Все категории и подкатегории
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={refreshCategories}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-300 hover:text-blue-700 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Обновить
          </button>
        </div>

        {/* Статистика */}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-slate-500">
              <FolderTree size={16} />
              <span className="text-xs">Категории</span>
            </div>

            <div className="mt-1 text-xl font-bold text-slate-900">
              {totalCategories}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-slate-500">
              <Package size={16} />
              <span className="text-xs">Объявления</span>
            </div>

            <div className="mt-1 text-xl font-bold text-slate-900">
              {totalListings.toLocaleString("ru-RU")}
            </div>
          </div>
        </div>

        {/* Поиск */}

        <div className="relative mt-5">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Найти категорию или подкатегорию..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Содержимое */}

      <div className="p-4 sm:p-6">
        {loading && categories.length === 0 ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
            <RefreshCw size={19} className="animate-spin" />
            Загружаем категории...
          </div>
        ) : error && categories.length === 0 ? (
          <div className="rounded-xl bg-red-50 p-5 text-center">
            <AlertCircle
              size={26}
              className="mx-auto mb-2 text-red-500"
            />

            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={refreshCategories}
              className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Повторить загрузку
            </button>
          </div>
        ) : filteredTree.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            {search
              ? "Категории не найдены"
              : "Категории пока не добавлены"}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTree.map((category) => (
              <div
                key={category._id}
                className="rounded-xl border border-slate-100 p-2"
              >
                <CategoryItem category={category} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// =====================================================
// SITEMAP
// =====================================================

export default function Sitemap() {
  return (
    <MainLayout>
      <Helmet>
        <title>Карта сайта — ZEO | Все категории Беларуси</title>

        <meta
          name="description"
          content="Полная карта сайта ZEO. Все категории и подкатегории товаров, услуг, недвижимости и транспорта Беларуси."
        />

        <link
          rel="canonical"
          href="https://zeo.by/sitemap"
        />

        <meta
          name="robots"
          content="index, follow"
        />
      </Helmet>

      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">

          {/* HERO */}

          <div className="relative mb-8 overflow-hidden rounded-3xl bg-linear-to-r from-[#101d3b] via-[#142e61] to-[#1764d8] p-7 text-white sm:p-10">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <Map size={26} />
              </div>

              <h1 className="text-3xl font-extrabold sm:text-4xl">
                Карта сайта ZEO
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Все категории, подкатегории, возможности
                и полезная информация белорусского
                маркетплейса ZEO в одном месте.
              </p>
            </div>

            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-35 border-white/5" />

            <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full border-35 border-white/5" />
          </div>

          {/* СТАТИЧЕСКИЕ РАЗДЕЛЫ */}

          <div className="mb-7 grid gap-5 md:grid-cols-2">
            {sections.map((section) => (
              <SitemapSection
                key={section.title}
                section={section}
              />
            ))}
          </div>

          {/* ДИНАМИЧЕСКИЙ КАТАЛОГ */}

          <DynamicCategoryCatalog />

          <p className="mt-8 text-center text-sm text-slate-500">
            ZEO — территория выгодных покупок в Беларуси.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
