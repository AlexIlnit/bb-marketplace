
import { Send, CircleCheck } from "lucide-react";

export default function ChatInput({
  text,
  setText,
  sending,
  isDealClosed,
  chatClosed,
  deal,
  onTyping,
  onSend,
}) {
  if (isDealClosed || chatClosed) {
    return (
      <div className="
        shrink-0 bg-gray-50 border-t border-gray-200
        px-3 sm:px-5 py-4
      ">
        <div className="
          max-w-4xl mx-auto flex items-center justify-center
          gap-2 text-sm text-gray-500 text-center
        ">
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

  return (
    <div className="
      shrink-0 bg-white border-t border-gray-200
      px-3 sm:px-5 py-3
    ">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end gap-2">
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

          <button
            type="button"
            onClick={() => onSend()}
            disabled={!text.trim() || sending}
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
        </div>
      </div>
    </div>
  );
}
