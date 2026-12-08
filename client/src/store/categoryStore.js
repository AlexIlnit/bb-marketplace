
import { create } from "zustand";
import { getCategories } from "../api/categoryApi";

// =====================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =====================================================

// Получаем ID родителя независимо от формата MongoDB
const getParentId = (parent) => {
  if (!parent) return null;

  if (typeof parent === "object") {
    return parent._id ? String(parent._id) : null;
  }

  return String(parent);
};

// Сортировка категорий по названию
const sortCategories = (items) =>
  [...items].sort((a, b) =>
    (a.name || "").localeCompare(
      b.name || "",
      "ru"
    )
  );

// =====================================================
// ПОСТРОЕНИЕ ДЕРЕВА КАТЕГОРИЙ
// =====================================================

export const buildCategoryTree = (categories = []) => {
  const map = new Map();

  // Создаём копии категорий с массивом children
  categories.forEach((category) => {
    map.set(String(category._id), {
      ...category,
      children: [],
    });
  });

  const roots = [];

  map.forEach((category) => {
    const parentId = getParentId(category.parent);

    if (parentId && map.has(parentId)) {
      map.get(parentId).children.push(category);
    } else {
      roots.push(category);
    }
  });

  // Сортируем все уровни
  const sortTree = (items) =>
    sortCategories(items).map((item) => ({
      ...item,
      children: sortTree(item.children),
    }));

  return sortTree(roots);
};

// =====================================================
// ПОЛУЧЕНИЕ ВСЕХ ВЛОЖЕННЫХ КАТЕГОРИЙ
// =====================================================

export const flattenCategoryTree = (tree = []) => {
  return tree.reduce((result, category) => {
    result.push(category);

    if (category.children?.length) {
      result.push(
        ...flattenCategoryTree(category.children)
      );
    }

    return result;
  }, []);
};

// =====================================================
// ZUSTAND STORE
// =====================================================

export const useCategoryStore = create((set, get) => ({
  categories: [],
  loading: false,
  error: null,

  // ---------------------------------------------------
  // Получить дерево категорий
  // ---------------------------------------------------

  getCategoryTree: () => {
    return buildCategoryTree(get().categories);
  },

  // ---------------------------------------------------
  // Получить плоский список всех категорий
  // ---------------------------------------------------

  getAllCategories: () => {
    return flattenCategoryTree(
      buildCategoryTree(get().categories)
    );
  },

  // ---------------------------------------------------
  // Найти категорию по ID
  // ---------------------------------------------------

  getCategoryById: (id) => {
    if (!id) return null;

    return get().categories.find(
      (category) =>
        String(category._id) === String(id)
    ) || null;
  },

  // ---------------------------------------------------
  // Получить дочерние категории
  // ---------------------------------------------------

  getSubcategories: (parentId) => {
    return get().categories.filter(
      (category) =>
        getParentId(category.parent) === String(parentId)
    );
  },

  // ---------------------------------------------------
  // Получить путь категории от корня
  // ---------------------------------------------------

  getCategoryPath: (id) => {
    const categories = get().categories;
    const path = [];

    let current = categories.find(
      (item) => String(item._id) === String(id)
    );

    while (current) {
      path.unshift(current);

      const parentId = getParentId(current.parent);

      if (!parentId) break;

      current = categories.find(
        (item) => String(item._id) === parentId
      );
    }

    return path;
  },

  // ===================================================
  // ЗАГРУЗКА
  // ===================================================

  fetchCategories: async (force = false) => {
    const state = get();

    if (state.loading) return;

    if (state.categories.length > 0 && !force) {
      return;
    }

    set({ loading: true, error: null });

    try {
      const { data } = await getCategories();

      set({
        categories: Array.isArray(data) ? data : [],
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error("Ошибка загрузки категорий:", error);

      set({
        loading: false,
        error:
          error?.response?.data?.message ||
          "Не удалось загрузить категории",
      });
    }
  },

  // ===================================================
  // ДОБАВЛЕНИЕ
  // ===================================================

  addCategory: (category) => {
    if (!category?._id) return;

    set((state) => {
      const exists = state.categories.some(
        (item) =>
          String(item._id) === String(category._id)
      );

      if (exists) return state;

      return {
        categories: [...state.categories, category],
      };
    });
  },

  // ===================================================
  // ИЗМЕНЕНИЕ
  // ===================================================

  updateCategory: (updatedCategory) => {
    if (!updatedCategory?._id) return;

    set((state) => ({
      categories: state.categories.map((category) =>
        String(category._id) === String(updatedCategory._id)
          ? { ...category, ...updatedCategory }
          : category
      ),
    }));
  },

  // ===================================================
  // УДАЛЕНИЕ
  // ===================================================

  removeCategory: (id) => {
    if (!id) return;

    set((state) => ({
      categories: state.categories.filter(
        (category) =>
          String(category._id) !== String(id)
      ),
    }));
  },

  // ===================================================
  // ПРИНУДИТЕЛЬНАЯ СИНХРОНИЗАЦИЯ
  // ===================================================

  refreshCategories: async () => {
    set({ loading: true, error: null });

    try {
      const { data } = await getCategories();

      set({
        categories: Array.isArray(data) ? data : [],
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error("Ошибка обновления категорий:", error);

      set({
        loading: false,
        error:
          error?.response?.data?.message ||
          "Не удалось обновить категории",
      });
    }
  },
}));
