
import { Send } from "lucide-react";

export default function SupportMessageInput({
  text,
  setText,
  sending,
  loading,
  isClosed,
  onSend,
}) {
  const disabled = sending || loading || isClosed;

  return (
    <div className="border-t border-slate-200 bg-white p-3">
      <form onSubmit={onSend} className="flex items-end gap-2">
        <textarea
          name="supportMessage"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          maxLength={5000}
          placeholder="Напишите сообщение..."
          disabled={disabled}
          className="min-h-11 max-h-25 min-w-0 flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!text.trim() || disabled}
          aria-label="Отправить сообщение"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 text-white transition hover:bg-[#1764d8] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
