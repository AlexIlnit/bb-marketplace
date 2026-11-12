import { formatTime, getMessageSenderId } from "../utils/supportHelpers";

/** Reusable, presentational message history for client and operator views. */
export default function SupportMessageList({
  messages = [],
  currentUserId,
  compact = false,
}) {
  if (!messages.length) return null;

  return (
    <>
      {messages.map((message) => {
        const own = getMessageSenderId(message) === currentUserId;

        return (
          <div
            key={message._id}
            className={`flex ${own ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`${compact ? "max-w-[82%] px-4 py-2.5" : "max-w-[88%] px-4 py-3 sm:max-w-[78%]"} rounded-2xl text-sm leading-5 ${
                own
                  ? "rounded-br-md bg-[#1764d8] text-white"
                  : `rounded-bl-md ${compact ? "bg-white" : "border border-slate-100 bg-white"} text-slate-800 shadow-sm`
              }`}
            >
              <p className="whitespace-pre-wrap wrap-break-word">
                {message.text}
              </p>
              <p
                className={`mt-1.5 text-right text-[10px] ${
                  own ? "text-blue-100" : "text-slate-400"
                }`}
              >
                {formatTime(message.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
    </>
  );
}
