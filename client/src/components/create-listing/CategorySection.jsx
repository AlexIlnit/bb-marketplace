import { ChevronRight, FolderOpen } from "lucide-react";

export default function CategorySection({
  sectionRef,
  sectionNumber,
  selectedCategory,
  onOpen,
}) {
  return (
    <section
      ref={sectionRef}
      className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {sectionNumber}
        </span>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Категория</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Выберите подходящий раздел
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-300 px-4 py-3.5 text-left transition hover:border-blue-400 hover:bg-blue-50/50"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FolderOpen size={20} />
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-gray-500">Выбранная категория</span>
            <span className="mt-0.5 block truncate text-sm font-medium text-gray-900">
              {selectedCategory?.name || "Выберите категорию"}
            </span>
          </span>
        </span>

        <ChevronRight size={19} className="shrink-0 text-gray-400" />
      </button>
    </section>
  );
}