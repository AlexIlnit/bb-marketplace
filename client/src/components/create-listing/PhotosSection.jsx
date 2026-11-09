
import { ImagePlus, X, Camera, ImageOff } from "lucide-react";

export default function PhotosSection({
  sectionRef,
  sectionNumber,
  existingImages = [],
  previews = [],
  maxImages = 5,
  isEditing = false,
  noPhotos = false,
  onImageSelect,
  onRemoveExistingImage,
  onRemoveImage,
  onToggleNoPhotos,
}) {
  const totalImages = existingImages.length + previews.length;
  const emptySlots = Math.max(0, maxImages - totalImages);
  const canAddImages = totalImages < maxImages && !noPhotos;

  return (
    <section
      ref={sectionRef}
      className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Заголовок */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            {sectionNumber}
          </span>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Фотографии
            </h2>

            <p className="mt-0.5 text-sm text-gray-500">
              Добавьте до {maxImages} фотографий
            </p>
          </div>
        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
          {totalImages}/{maxImages}
        </span>
      </div>

      {/* Фотографии */}
      {noPhotos ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center">
          <ImageOff className="mb-3 h-9 w-9 text-gray-400" />

          <p className="font-medium text-gray-700">
            Объявление без фотографий
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Вы сможете добавить фотографии позже, если это будет необходимо.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {/* Уже загруженные фотографии */}
          {existingImages.map((image, index) => {
            const imageUrl =
              typeof image === "string"
                ? image
                : image?.url || image?.secure_url;

            return (
              <div
                key={image?._id || image?.public_id || imageUrl || index}
                className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
              >
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={`Фотография объявления ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}

                {index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-[10px] font-medium text-white">
                    Главное фото
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onRemoveExistingImage(index)}
                  aria-label="Удалить фотографию"
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X size={15} />
                </button>
              </div>
            );
          })}

          {/* Новые фотографии */}
          {previews.map((preview, index) => {
            const imageUrl =
              typeof preview === "string"
                ? preview
                : preview?.url;

            return (
              <div
                key={`${imageUrl || "preview"}-${index}`}
                className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
              >
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={`Новая фотография ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}

                {existingImages.length === 0 && index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-[10px] font-medium text-white">
                    Главное фото
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onRemoveImage(index)}
                  aria-label="Удалить фотографию"
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X size={15} />
                </button>
              </div>
            );
          })}

          {/* Добавление фотографий */}
          {emptySlots > 0 &&
            Array.from({ length: emptySlots }).map((_, index) => (
              <label
                key={`empty-${index}`}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-gray-400 transition ${
                  canAddImages && index === 0
                    ? "cursor-pointer hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
                    : "cursor-default"
                }`}
              >
                {index === 0 && canAddImages ? (
                  <>
                    <ImagePlus size={25} />

                    <span className="mt-2 text-xs font-medium">
                      Добавить фото
                    </span>

                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={onImageSelect}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </>
                ) : (
                  <>
                    <Camera size={22} />

                    <span className="mt-2 text-xs">
                      Фото
                    </span>
                  </>
                )}
              </label>
            ))}
        </div>
      )}

      {/* Публикация без фотографий */}
      {!isEditing && (
        <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={noPhotos}
            onChange={(event) =>
              onToggleNoPhotos(event.target.checked)
            }
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />

          Опубликовать без фотографий
        </label>
      )}

      {/* Совет */}
      <div className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <p className="font-medium">Совет</p>

        <p className="mt-1 text-blue-700">
          Добавьте качественные фотографии — так покупателям будет проще
          оценить ваше предложение.
        </p>
      </div>
    </section>
  );
}
