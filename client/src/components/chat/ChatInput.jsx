
import { useRef } from "react";
import {
  Send,
  CircleCheck,
  ImagePlus,
  X,
} from "lucide-react";

const MAX_IMAGES = 5;

export default function ChatInput({
  text,
  setText,
  sending,
  isDealClosed,
  chatClosed,
  deal,
  onTyping,
  onSend,
  selectedImages = [],
  onImagesChange,
}) {
  const fileInputRef = useRef(null);

  if (isDealClosed || chatClosed) {
    return (
      <div className="shrink-0 bg-gray-50 border-t border-gray-200 px-3 sm:px-5 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-2 text-sm text-gray-500 text-center">
          <CircleCheck
            size={18}
            className={
              deal?.status === "completed"
                ? "text-green-500 shrink-0"
                : "text-red-500 shrink-0"
            }
          />

          <span>
            {chatClosed
              ? "Этот разговор завершён. Отправка сообщений недоступна. Чтобы продолжить общение, начните новый разговор."
              : deal?.status === "completed"
                ? "Сделка завершена. Отправка новых сообщений недоступна."
                : "Сделка отменена. Отправка новых сообщений недоступна."}
          </span>
        </div>
      </div>
    );
  }

 const handleFiles = (event) => {
  const files = Array.from(event.target.files || []);
  const validFiles = [];

  for (const file of files) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      continue;
    }

    if (file.size > 10 * 1024 * 1024) {
      continue;
    }

    if (selectedImages.length + validFiles.length >= MAX_IMAGES) {
      break;
    }

    validFiles.push({
      file,
      preview: URL.createObjectURL(file),
    });
  }

  if (validFiles.length) {
    onImagesChange?.([...selectedImages, ...validFiles]);
  }

  event.target.value = "";
};
  const removeImage = (index) => {
    const item = selectedImages[index];

    if (item?.preview) {
      URL.revokeObjectURL(item.preview);
    }

    onImagesChange?.(
      selectedImages.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="shrink-0 bg-white border-t border-gray-200 px-3 sm:px-5 py-3">
      <div className="max-w-4xl mx-auto">

        {/* Предпросмотр фотографий */}
        {selectedImages.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-3">
            {selectedImages.map((item, index) => (
              <div
                key={item.preview}
                className="relative shrink-0"
              >
                <img
                  src={item.preview}
                  alt="Прикреплённая фотография"
                  className="w-16 h-16 rounded-xl object-cover border"
                />

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  disabled={sending}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center"
                  aria-label="Удалить фотографию"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2">

          {/* Скрытый input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFiles}
            className="hidden"
          />

          {/* Кнопка добавить фото */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={
              sending ||
              selectedImages.length >= MAX_IMAGES
            }
            aria-label="Добавить фотографии"
            title="Добавить фотографии"
            className="
              w-11 h-11 shrink-0 rounded-full
              flex items-center justify-center
              border border-blue-200 bg-blue-50
              text-[#1764d8] hover:bg-blue-100
              disabled:opacity-40 transition
            "
          >
            <ImagePlus size={21} />
          </button>

          {/* Поле сообщения */}
          <textarea
            id="chatpageMessage"
            name="chatpageMessage"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              onTyping();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                onSend();
              }
            }}
            rows={1}
            placeholder="Напишите сообщение..."
            className="
              flex-1 resize-none min-h-11 max-h-32
              border border-gray-200 rounded-2xl
              px-4 py-3 text-base outline-none
              focus:border-blue-500 focus:ring-2
              focus:ring-blue-100 transition
              bg-gray-50 focus:bg-white
            "
          />

          {/* Отправить */}
          <button
            type="button"
            onClick={() => onSend()}
            disabled={
              (!text.trim() && selectedImages.length === 0) ||
              sending
            }
            aria-label="Отправить сообщение"
            className="
              w-11 h-11 rounded-full flex items-center
              justify-center bg-[#1764d8] hover:bg-blue-700
              disabled:bg-gray-200 disabled:text-gray-400
              text-white transition shrink-0
            "
          >
            <Send size={18} className="translate-x-px" />
          </button>
        </div>

        <div className="text-[10px] text-gray-400 mt-1.5 px-1">
          Enter — отправить · Shift + Enter — новая строка
          {selectedImages.length > 0 &&
            ` · Фото: ${selectedImages.length}/${MAX_IMAGES}`}
        </div>
      </div>
    </div>
  );
}
