import { MessageCircle, Phone, Check } from "lucide-react";

export default function ContactSection({
  sectionRef,
  sectionNumber,
  showPhone,
  allowChat,
  user,
  onShowPhoneChange,
  onAllowChatChange,
}) {
  const hasPhone = Boolean(user?.phone);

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
          <h2 className="text-lg font-semibold text-gray-900">
            Способы связи
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Выберите, как покупатели смогут с вами связаться
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Phone size={19} />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-gray-800">
              Показывать номер телефона
            </span>
            <span className="mt-0.5 block text-xs text-gray-500">
              {hasPhone
                ? user.phone
                : "Добавьте номер телефона в профиле"}
            </span>
          </span>

          <input
            type="checkbox"
            checked={showPhone}
            disabled={!hasPhone}
            onChange={(event) => onShowPhoneChange(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed"
          />
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <MessageCircle size={19} />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-gray-800">
              Разрешить сообщения в чате
            </span>
            <span className="mt-0.5 block text-xs text-gray-500">
              Покупатели смогут написать вам через ZEO
            </span>
          </span>

          <input
            type="checkbox"
            checked={allowChat}
            onChange={(event) => onAllowChatChange(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
        </label>
      </div>

      {!showPhone && !allowChat && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          Выключены оба способа связи. Покупатели не смогут связаться с вами
          через объявление.
        </p>
      )}

      {showPhone && !hasPhone && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          Чтобы показывать телефон, сначала добавьте номер в настройках профиля.
        </p>
      )}

      {(showPhone && hasPhone) || allowChat ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-green-700">
          <Check size={14} />
          Должен быть доступен хотя бы один способ для связи
        </p>
      ) : null}
    </section>
  );
}