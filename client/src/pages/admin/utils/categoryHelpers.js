/**
 * Нормализует parent категории: API может вернуть объект или строковый ID.
 */
export function getCategoryParentId(category) {
  return category?.parent?._id || category?.parent || null;
}

/**
 * Возвращает главные категории.
 */
export function getMainCategories(categories = []) {
  return categories.filter((category) => !getCategoryParentId(category));
}

/**
 * Возвращает подкатегории указанной родительской категории.
 */
export function getCategoryChildren(categories = [], parentId) {
  return categories.filter((category) => {
    const categoryParentId = getCategoryParentId(category);

    return (
      categoryParentId &&
      String(categoryParentId) === String(parentId)
    );
  });
}
