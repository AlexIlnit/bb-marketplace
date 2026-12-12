
import {
  ChevronLeft,
  ChevronRight,
  X,
  FolderOpen,
  Check,
} from "lucide-react";

export default function CategoryModal({
  open,
  categoryPath = [],
  rootCategories = [],
  getSubcategories,
  onClose,
  onBack,
  onResetPath,
  onOpenCategory,
  onSelectCategory,
}) {
  if (!open) return null;

  const currentCategories =
    categoryPath.length > 0
      ? getSubcategories(categoryPath[categoryPath.length - 1]._id)
      : rootCategories;

  return (
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Заголовок */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Выберите категорию
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Можно выбрать любой раздел или перейти глубже
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X size={20} />
          </button>
        </div>

        {/* Навигация */}
        <div className="border-b border-gray-100 px-5 py-3">
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto text-sm">

            <button
              type="button"
              onClick={() => onResetPath(0)}
              className={`shrink-0 transition ${
                categoryPath.length === 0
                  ? "font-semibold text-gray-900"
                  : "text-blue-600 hover:text-blue-700"
              }`}
            >
              Все категории
            </button>

            {categoryPath.map((category, index) => (
              <div
                key={category._id}
                className="flex min-w-0 shrink-0 items-center gap-2"
              >
                <ChevronRight
                  size={14}
                  className="shrink-0 text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => onResetPath(index + 1)}
                  className={`truncate ${
                    index === categoryPath.length - 1
                      ? "font-semibold text-gray-900"
                      : "text-blue-600 hover:text-blue-700"
                  }`}
                >
                  {category.name}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Назад */}
        {categoryPath.length > 0 && (
          <div className="px-5 pt-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition hover:text-blue-700"
            >
              <ChevronLeft size={17} />
              Назад
            </button>
          </div>
        )}

        {/* Список категорий */}
        
<div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
  {currentCategories.length > 0 ? (
    <div className="space-y-1">
      {currentCategories.map((category) => {
        const children = getSubcategories(category._id);
        const hasChildren = children.length > 0;

        return (
          <div
            key={category._id}
            className="flex items-center justify-between gap-2 rounded-xl px-3 py-3 transition hover:bg-blue-50"
          >
            {/* Нажатие на категорию — выбор */}
            <button
              type="button"
              onClick={() => onSelectCategory(category)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <FolderOpen size={18} />
              </span>

              <span className="truncate text-sm font-medium text-gray-800">
                {category.name}
              </span>
            </button>

            {/* Стрелка — переход в подкатегории */}
            {hasChildren && (
              <button
                type="button"
                onClick={() => onOpenCategory(category)}
                aria-label={`Открыть подкатегории ${category.name}`}
                title="Открыть подкатегории"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-blue-100 hover:text-blue-600"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  ) : (
    <div className="py-10 text-center">
      <p className="text-sm text-gray-500">
        В этой категории нет вложенных разделов.
      </p>
    </div>
  )}
</div>


        {/* Подвал */}
        <div className="border-t border-gray-100 bg-gray-50 px-5 py-3">
          <p className="text-xs text-gray-500">
            Нажмите «Выбрать», чтобы использовать категорию,
            или стрелку, чтобы посмотреть подразделы.
          </p>
        </div>

      </div>
    </div>
  );
}
