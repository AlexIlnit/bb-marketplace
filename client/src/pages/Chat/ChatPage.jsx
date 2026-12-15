
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ImagePlus,
  X,
  Send,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";
import MainLayout from "../../layouts/MainLayout";
import { markConversationAsRead } from "../../api/chatApi";
import { useAuthStore } from "../../store/authStore";
import { uploadImage } from "../../api/uploadApi";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function ChatPage() {
  const { id } = useParams();

  const user = useAuthStore((s) => s.user);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // =====================================================
  // ЗАГРУЗКА СООБЩЕНИЙ
  // =====================================================

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    const loadMessages = async () => {
      try {
        const { data } = await api.get(
          `/chat/messages/${id}`
        );

        if (cancelled) return;

        setMessages(data);

        await markConversationAsRead(id);

        if (!cancelled) {
          window.dispatchEvent(
            new CustomEvent("conversationRead", {
              detail: { conversationId: id },
            })
          );
        }
      } catch (error) {
        console.error(
          "Ошибка загрузки сообщений:",
          error
        );
      }
    };

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // =====================================================
  // ПРОКРУТКА К ПОСЛЕДНЕМУ СООБЩЕНИЮ
  // =====================================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // =====================================================
  // ОСВОБОЖДЕНИЕ ВРЕМЕННЫХ URL
  // =====================================================

  useEffect(() => {
    return () => {
      selectedImages.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });
    };
  }, [selectedImages]);

  // =====================================================
  // ВЫБОР ФОТОГРАФИЙ
  // =====================================================

  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files || []);

    setError("");

    const remaining =
      MAX_IMAGES - selectedImages.length;

    if (remaining <= 0) {
      setError(
        `Можно прикрепить не более ${MAX_IMAGES} фотографий`
      );

      event.target.value = "";
      return;
    }

    const validFiles = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          "Поддерживаются только JPG, PNG и WebP"
        );
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(
          "Размер одной фотографии не должен превышать 10 МБ"
        );
        continue;
      }

      if (
        selectedImages.length + validFiles.length >=
        MAX_IMAGES
      ) {
        setError(
          `Можно прикрепить не более ${MAX_IMAGES} фотографий`
        );
        break;
      }

      validFiles.push(file);
    }

    const newImages = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => [
      ...prev,
      ...newImages,
    ]);

    event.target.value = "";
  };

  // =====================================================
  // УДАЛЕНИЕ ФОТОГРАФИИ
  // =====================================================

  const removeImage = (index) => {
    setSelectedImages((prev) => {
      const item = prev[index];

      if (item) {
        URL.revokeObjectURL(item.preview);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  // =====================================================
  // ЗАГРУЗКА ФОТОГРАФИЙ НА СЕРВЕР
  // =====================================================

  const uploadSelectedImages = async () => {
    const uploadedUrls = await Promise.all(
      selectedImages.map(async ({ file }) => {
        const response = await uploadImage(file);

        const data = response?.data;

        const url =
          data?.url ||
          data?.imageUrl ||
          data?.secure_url ||
          data?.data?.url ||
          data?.data?.imageUrl ||
          data?.result?.url;

        if (
          typeof url !== "string" ||
          !url.startsWith("https://")
        ) {
          throw new Error(
            "Сервер не вернул ссылку на фотографию"
          );
        }

        return url;
      })
    );

    return uploadedUrls;
  };

  // =====================================================
  // ОТПРАВКА СООБЩЕНИЯ
  // =====================================================

  const sendMessage = async (event) => {
    event?.preventDefault();

    if (sending) return;

    const messageText = text.trim();

    if (
      !messageText &&
      selectedImages.length === 0
    ) {
      return;
    }

    if (!id) return;

    setSending(true);
    setError("");

    try {
      // Сначала загружаем фотографии.
      const imageUrls =
        selectedImages.length > 0
          ? await uploadSelectedImages()
          : [];

      // Затем отправляем сообщение с URL фотографий.
      const { data } = await api.post(
        "/chat/message",
        {
          conversationId: id,
          text: messageText,
          images: imageUrls,
        }
      );

      setMessages((prev) => [
        ...prev,
        data,
      ]);

      setText("");

      setSelectedImages((prev) => {
        prev.forEach((item) => {
          URL.revokeObjectURL(item.preview);
        });

        return [];
      });
    } catch (error) {
      console.error(
        "Ошибка отправки сообщения:",
        error
      );

      setError(
        error.response?.data?.message ||
        error.message ||
        "Не удалось отправить сообщение"
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // ОПРЕДЕЛЕНИЕ ОТПРАВИТЕЛЯ
  // =====================================================

  const isMyMessage = (message) => {
    const senderId =
      message.senderId?._id ||
      message.senderId;

    return String(senderId) === String(user?._id);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto my-4 h-[80vh] min-h-100 flex flex-col overflow-hidden border border-gray-200 rounded-2xl bg-white shadow-sm">

        {/* Заголовок */}
        <div className="px-4 py-3 border-b bg-white">
          <h2 className="font-semibold text-gray-800">
            Переписка
          </h2>
          <p className="text-xs text-gray-500">
            Ваши сообщения и фотографии
          </p>
        </div>

        {/* Сообщения */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">

          {messages.length === 0 && (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">
              Пока нет сообщений. Начните общение!
            </div>
          )}

          {messages.map((msg) => {
            const mine = isMyMessage(msg);

            return (
              <div
                key={msg._id}
                className={`flex ${
                  mine
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] min-w-25 rounded-2xl px-3 py-2 shadow-sm ${
                    mine
                      ? "bg-green-600 text-white rounded-br-sm"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-sm"
                  }`}
                >

                  {/* Текст сообщения */}
                  {msg.text && (
                    <p className="text-sm whitespace-pre-wrap wrap-break-word">
                      {msg.text}
                    </p>
                  )}

                  {/* Фотографии */}
                  {Array.isArray(msg.images) &&
                    msg.images.length > 0 && (
                      <div
                        className={`grid gap-2 mt-2 ${
                          msg.images.length === 1
                            ? "grid-cols-1"
                            : "grid-cols-2"
                        }`}
                      >
                        {msg.images.map(
                          (image, index) => (
                            <a
                              key={`${msg._id}-${index}`}
                              href={image}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block overflow-hidden rounded-xl"
                            >
                              <img
                                src={image}
                                alt={`Фотография ${index + 1}`}
                                loading="lazy"
                                className="w-full max-h-64 object-cover hover:opacity-90 transition"
                              />
                            </a>
                          )
                        )}
                      </div>
                    )}

                  <div
                    className={`text-[10px] mt-1 text-right ${
                      mine
                        ? "text-green-100"
                        : "text-gray-400"
                    }`}
                  >
                    {msg.createdAt
                      ? new Date(
                          msg.createdAt
                        ).toLocaleTimeString(
                          "ru-RU",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )
                      : ""}
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />

        </div>

        {/* Ошибка */}
        {error && (
          <div className="mx-3 mt-2 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle
              size={17}
              className="shrink-0 mt-0.5"
            />
            <span>{error}</span>
          </div>
        )}

        {/* Предпросмотр фотографий */}
        {selectedImages.length > 0 && (
          <div className="px-3 pt-3 border-t bg-white">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {selectedImages.map(
                (item, index) => (
                  <div
                    key={item.preview}
                    className="relative shrink-0"
                  >
                    <img
                      src={item.preview}
                      alt="Предпросмотр"
                      className="w-20 h-20 rounded-xl object-cover border"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeImage(index)
                      }
                      disabled={sending}
                      className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rounded-full bg-gray-900 text-white shadow disabled:opacity-50"
                      aria-label="Удалить фотографию"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )
              )}
            </div>

            <p className="text-xs text-gray-400 pb-2">
              Выбрано фотографий: {selectedImages.length}/{MAX_IMAGES}
            </p>
          </div>
        )}

        {/* Поле ввода */}
<form
  onSubmit={sendMessage}
  className="p-3 border-t flex items-center gap-2 bg-white"
>
  <input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    multiple
    onChange={handleImageSelect}
    className="hidden"
  />

  {/* Добавить фото */}
  <button
    type="button"
    onClick={() => fileInputRef.current?.click()}
    disabled={sending || selectedImages.length >= MAX_IMAGES}
    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-40"
    title="Добавить фото"
    aria-label="Добавить фото"
  >
    <ImagePlus size={23} />
  </button>

  <input
    id="chatpageMessage"
    name="chatpageMessage"
    value={text}
    onChange={(e) => setText(e.target.value)}
    disabled={sending}
    placeholder="Напишите сообщение..."
    className="min-w-0 flex-1 border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
  />

  <button
    type="submit"
    disabled={
      sending ||
      (!text.trim() && selectedImages.length === 0)
    }
    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
    title="Отправить сообщение"
  >
    {sending ? (
      <LoaderCircle size={20} className="animate-spin" />
    ) : (
      <Send size={19} />
    )}
  </button>
</form>

      </div>
    </MainLayout>
  );
}
