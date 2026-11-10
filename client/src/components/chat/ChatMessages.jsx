
import { useEffect, useRef } from "react";
import {
  Send,
  User,
  Check,
  CheckCheck,
} from "lucide-react";

import {
  formatTime,
  formatMessageDate,
} from "./chatConstants";

export default function ChatMessages({
  messages,
  loading,
  typing,
  userId,
}) {
  const chatRef = useRef(null);

  useEffect(() => {
    const element = chatRef.current;
    if (!element) return;

    requestAnimationFrame(() => {
      element.scrollTop = element.scrollHeight;
    });
  }, [messages.length, typing]);

  return (
    <div
      ref={chatRef}
      className="
        flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden
        overscroll-contain px-3 sm:px-6 py-5
      "
    >
      {loading ? (
        <div className="h-full flex items-center justify-center text-sm text-gray-400">
          Загрузка сообщений...
        </div>
      ) : messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center">
          <div className="
            w-14 h-14 rounded-full bg-white shadow-sm
            flex items-center justify-center mb-3
          ">
            <Send size={22} className="text-gray-300" />
          </div>

          <p className="text-sm font-medium text-gray-600">
            Начните общение
          </p>

          <p className="text-xs text-gray-400 mt-1 max-w-xs">
            Напишите сообщение продавцу или покупателю
          </p>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-2">
          {messages.map((message, index) => {
            const senderId =
              typeof message.senderId === "object"
                ? message.senderId?._id
                : message.senderId;

            const isMe = String(senderId) === String(userId);
            const previous = messages[index - 1];

            const showDate =
              !previous ||
              new Date(previous.createdAt).toDateString() !==
                new Date(message.createdAt).toDateString();

            const sender =
              typeof message.senderId === "object"
                ? message.senderId
                : null;

            return (
              <div key={message._id}>
                {showDate && (
                  <div className="flex justify-center my-5">
                    <span className="
                      px-3 py-1 rounded-full bg-white shadow-sm
                      text-[11px] text-gray-400
                    ">
                      {formatMessageDate(message.createdAt)}
                    </span>
                  </div>
                )}

                <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div className={`
                    flex items-end gap-2 max-w-[88%] sm:max-w-[70%]
                    ${isMe ? "flex-row-reverse" : ""}
                  `}>
                    {!isMe && (
                      <div className="
                        w-7 h-7 rounded-full overflow-hidden
                        bg-gray-200 shrink-0
                      ">
                        {sender?.avatar ? (
                          <img
                            src={sender.avatar}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="
                            w-full h-full flex items-center
                            justify-center text-gray-400
                          ">
                            <User size={14} />
                          </div>
                        )}
                      </div>
                    )}

                    <div className={`
                      px-3.5 py-2.5 rounded-2xl shadow-sm
                      ${
                        isMe
                          ? "bg-green-600 text-white rounded-br-md"
                          : "bg-white text-gray-800 border border-gray-100 rounded-bl-md"
                      }
                    `}>
                      <p className="text-sm whitespace-pre-wrap wrap-break-word">
                        {message.text}
                      </p>

                      <div className={`
                        flex items-center justify-end gap-1 mt-1
                        text-[10px]
                        ${isMe ? "text-green-100" : "text-gray-400"}
                      `}>
                        {formatTime(message.createdAt)}

                        {isMe && (
                          message.isRead
                            ? <CheckCheck size={14} />
                            : <Check size={13} />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Индикатор набора сообщения */}
          {typing && (
            <div className="flex items-end gap-2 mt-3 animate-in fade-in duration-200">
              <div className="
                w-7 h-7 rounded-full bg-gray-200
                flex items-center justify-center shrink-0
              ">
                <User size={14} className="text-gray-400" />
              </div>

              <div className="
                flex items-center gap-1.5
                px-4 py-3.5
                bg-white border border-gray-100
                rounded-2xl rounded-bl-md shadow-sm
              ">
                <span className="text-xs text-gray-400 mr-1">
                  Печатает
                </span>

                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="
                      w-1.5 h-1.5 rounded-full bg-green-500
                      animate-bounce
                    "
                    style={{
                      animationDelay: `${dot * 150}ms`,
                      animationDuration: "0.8s",
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
