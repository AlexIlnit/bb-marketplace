
import { useMemo, useState } from "react";

export default function useListingCategories({
  categories,
  form,
  setForm,
  setCharacteristics,
}) {
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryPath, setCategoryPath] = useState([]);

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (cat) => String(cat._id) === String(form.category)
      ),
    [categories, form.category]
  );

  const getParentId = (category) => {
    if (!category?.parent) return null;

    if (typeof category.parent === "object") {
      return category.parent._id;
    }

    return category.parent;
  };

  const rootCategories = useMemo(
    () => categories.filter((cat) => !getParentId(cat)),
    [categories]
  );

  const getSubcategories = (parentId) => {
    return categories.filter(
      (cat) => String(getParentId(cat)) === String(parentId)
    );
  };

  const openCategory = (category) => {
    const subcategories = getSubcategories(category._id);

    if (subcategories.length > 0) {
      setCategoryPath((prev) => [...prev, category]);
      return;
    }

    setForm((prev) => ({
      ...prev,
      category: category._id,
    }));

    // При смене категории сбрасываем характеристики предыдущей.
    setCharacteristics({});

    closeCategoryModal();
  };

  const goBackCategory = () => {
    setCategoryPath((prev) => prev.slice(0, -1));
  };

  const closeCategoryModal = () => {
    setShowCategoryModal(false);
    setCategoryPath([]);
  };

  const openCategoryModal = () => {
    setCategoryPath([]);
    setShowCategoryModal(true);
  };

  const resetCategoryPath = () => {
    setCategoryPath([]);
  };

  return {
    selectedCategory,
    rootCategories,
    getSubcategories,
    showCategoryModal,
    setShowCategoryModal,
    categoryPath,
    setCategoryPath,
    openCategory,
    goBackCategory,
    closeCategoryModal,
    openCategoryModal,
    resetCategoryPath,
  };
}
