
import { useMemo, useState, useCallback } from "react";

export default function useListingCategories({
  categories,
  form,
  setForm,
  setCharacteristics,
}) {
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryPath, setCategoryPath] = useState([]);

  const getParentId = useCallback((category) => {
    if (!category?.parent) return null;

    if (typeof category.parent === "object") {
      return category.parent._id;
    }

    return category.parent;
  }, []);

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (cat) => String(cat._id) === String(form.category)
      ),
    [categories, form.category]
  );

  const rootCategories = useMemo(
    () => categories.filter((cat) => !getParentId(cat)),
    [categories, getParentId]
  );

  const getSubcategories = useCallback(
    (parentId) => {
      return categories.filter(
        (cat) => String(getParentId(cat)) === String(parentId)
      );
    },
    [categories, getParentId]
  );

  // Выбор категории любого уровня.
  const selectCategory = useCallback(
    (category) => {
      if (!category?._id) return;

      setForm((prev) => ({
        ...prev,
        category: category._id,
      }));

      // Сбрасываем характеристики предыдущей категории.
      setCharacteristics({});

      setShowCategoryModal(false);
      setCategoryPath([]);
    },
    [setForm, setCharacteristics]
  );

  // Переход внутрь категории.
  const openCategory = useCallback((category) => {
    if (!category?._id) return;

    const subcategories = getSubcategories(category._id);

    if (subcategories.length > 0) {
      setCategoryPath((prev) => [...prev, category]);
    } else {
      // Если вложенных категорий нет — выбираем её.
      selectCategory(category);
    }
  }, [getSubcategories, selectCategory]);

  const goBackCategory = useCallback(() => {
    setCategoryPath((prev) => prev.slice(0, -1));
  }, []);

  const closeCategoryModal = useCallback(() => {
    setShowCategoryModal(false);
    setCategoryPath([]);
  }, []);

  const openCategoryModal = useCallback(() => {
    setCategoryPath([]);
    setShowCategoryModal(true);
  }, []);

  const resetCategoryPath = useCallback((level = 0) => {
    setCategoryPath((prev) => prev.slice(0, level));
  }, []);

  return {
    selectedCategory,
    rootCategories,
    getSubcategories,

    showCategoryModal,
    setShowCategoryModal,

    categoryPath,
    setCategoryPath,

    openCategory,
    selectCategory,

    goBackCategory,
    closeCategoryModal,
    openCategoryModal,
    resetCategoryPath,
  };
}
