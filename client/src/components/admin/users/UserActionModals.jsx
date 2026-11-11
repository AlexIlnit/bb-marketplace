import {
  Bell,
  CheckCircle,
  LoaderCircle,
  Mail,
  Minus,
  Plus,
  Send,
  Star,
  UserCog,
  Users,
  X,
} from "lucide-react";

export function NotificationModal({
  target,
  message,
  setMessage,
  link,
  setLink,
  sending,
  error,
  success,
  onClose,
  onSend,
}) {
  if (!true) return null;

  return (
    <div
      className="fixed inset-0 z-110 bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={() => {
        if (!sending) onClose();
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-gray-900">
              Новое уведомление
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              {target
                ? `Получатель: ${target.name}`
                : "Массовая рассылка всем пользователям"}
            </p>
          </div>

          <button
            disabled={sending}
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
              {target ? <UserCog size={18} /> : <Users size={18} />}
            </div>

            <div>
              <div className="text-xs text-gray-500">Получатель</div>

              <div className="text-sm font-semibold text-gray-900">
                {target ? target.name : "Все пользователи"}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Текст уведомления *
            </label>

            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Введите текст уведомления..."
              rows={5}
              maxLength={1000}
              disabled={sending}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none resize-none text-sm transition disabled:opacity-50"
            />

            <div className="text-right text-xs text-gray-400 mt-1">
              {message.length}/1000
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Ссылка для перехода{" "}
              <span className="font-normal text-gray-400">
                (необязательно)
              </span>
            </label>

            <input
              type="text"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="/profile или /favorites"
              maxLength={500}
              disabled={sending}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-500 outline-none text-sm transition disabled:opacity-50"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              disabled={sending}
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition disabled:opacity-50"
            >
              Отмена
            </button>

            <button
              disabled={sending || !message.trim()}
              onClick={onSend}
              className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {sending ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}

              {sending ? "Отправка..." : "Отправить"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PointsModal({
  user,
  amount,
  setAmount,
  reason,
  setReason,
  action,
  setAction,
  saving,
  error,
  success,
  onClose,
  onSave,
}) {
  if (!user) return null;

  const balance = Number(user.points || 0);
  const numericAmount = Number(amount);

  const validAmount =
    Number.isSafeInteger(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= 100000;

  const insufficientBalance =
    action === "subtract" && numericAmount > balance;

  return (
    <div
      className="fixed inset-0 z-120 bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-gray-900">
              Управление баллами
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Пользователь: {user.name}
            </p>
          </div>

          <button
            disabled={saving}
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Текущий баланс</div>

              <div className="text-2xl font-bold text-amber-700 mt-1">
                {balance.toLocaleString("ru-RU")}
              </div>
            </div>

            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Star size={22} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <button
              type="button"
              disabled={saving}
              onClick={() => setAction("add")}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
                action === "add"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Plus size={16} />
              Начислить
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => setAction("subtract")}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
                action === "subtract"
                  ? "bg-white text-red-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Minus size={16} />
              Списать
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {action === "add"
                ? "Количество баллов для начисления"
                : "Количество баллов для списания"}
            </label>

            <input
              type="number"
              min="1"
              max="100000"
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={saving}
              placeholder="Например, 100"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-amber-500 outline-none text-lg font-semibold transition disabled:opacity-50"
            />

            <p className="text-xs text-gray-400 mt-2">
              {action === "add"
                ? "Можно начислить от 1 до 100 000 баллов."
                : `Можно списать от 1 до ${balance.toLocaleString("ru-RU")} баллов.`}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Причина операции
              <span className="font-normal text-gray-400 ml-1">
                (необязательно)
              </span>
            </label>

            <input
              type="text"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={saving}
              maxLength={300}
              placeholder="Например, компенсация пользователю"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-amber-500 outline-none text-sm transition disabled:opacity-50"
            />
          </div>

          {validAmount && (
            <div
              className={`rounded-xl p-3 text-sm ${
                action === "add"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              <div className="flex justify-between items-center gap-2">
                <span>
                  {action === "add"
                    ? "Будет начислено:"
                    : "Будет списано:"}
                </span>

                <strong>
                  {action === "subtract" ? "−" : "+"}
                  {numericAmount.toLocaleString("ru-RU")} баллов
                </strong>
              </div>

              <div className="flex justify-between items-center gap-2 mt-2">
                <span>Баланс после операции:</span>

                <strong>
                  {(
                    balance +
                    (action === "subtract" ? -1 : 1) * numericAmount
                  ).toLocaleString("ru-RU")}{" "}
                  баллов
                </strong>
              </div>

              {insufficientBalance && (
                <p className="mt-2 font-medium">
                  Недостаточно баллов для списания.
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              disabled={saving}
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition disabled:opacity-50"
            >
              Закрыть
            </button>

            <button
              disabled={saving || !validAmount || insufficientBalance}
              onClick={onSave}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Star size={17} />
              )}

              {saving
                ? "Обработка..."
                : action === "add"
                  ? "Начислить баллы"
                  : "Списать баллы"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}