
import {
  Check,
  CircleCheck,
  CircleX,
  Clock3,
  Star,
  X,
} from "lucide-react";

import { CANCEL_REASONS, DEAL_STATUS } from "./chatConstants";

export default function DealBar({
  deal,
  isSeller,
  isBuyer,
  alreadyRated,
  onRequestCompletion,
  onConfirmDeal,
  onCancel,
  onRate,
}) {
  if (!deal) return null;

  const dealStatus = DEAL_STATUS[deal.status];

  const StatusIcon =
    deal.status === "completed"
      ? CircleCheck
      : deal.status === "cancelled"
        ? CircleX
        : Clock3;

  return (
    <div className="
      shrink-0 bg-white border-b border-gray-200
      px-3 sm:px-5 py-3
    ">
      <div className="
        max-w-4xl mx-auto flex flex-wrap
        items-center gap-2
      ">
        {dealStatus && (
          <div className={`
            inline-flex items-center gap-1.5
            px-2.5 py-1 rounded-lg border
            text-xs font-medium ${dealStatus.className}
          `}>
            <StatusIcon size={14} />
            {dealStatus.label}
          </div>
        )}

        {deal.status === "active" && (
          <>
            {isSeller && !deal.completionRequested && (
              <button
                type="button"
                onClick={onRequestCompletion}
                className="
                  inline-flex items-center gap-1.5
                  px-3 py-1.5 rounded-lg bg-green-600
                  hover:bg-green-700 text-white
                  text-xs font-medium transition
                "
              >
                <Check size={14} />
                Завершить
              </button>
            )}

            {isBuyer && deal.completionRequested && (
              <button
                type="button"
                onClick={onConfirmDeal}
                className="
                  inline-flex items-center gap-1.5
                  px-3 py-1.5 rounded-lg bg-blue-600
                  hover:bg-blue-700 text-white
                  text-xs font-medium transition
                "
              >
                <Check size={14} />
                Подтвердить
              </button>
            )}

            <button
              type="button"
              onClick={onCancel}
              className="
                inline-flex items-center gap-1.5
                px-3 py-1.5 rounded-lg bg-white
                border border-gray-200 hover:bg-red-50
                hover:text-red-600 hover:border-red-200
                text-gray-600 text-xs font-medium transition
              "
            >
              <X size={14} />
              Отменить
            </button>
          </>
        )}

        {deal.status === "active" &&
          isSeller &&
          deal.completionRequested && (
            <span className="text-xs text-gray-500">
              Ожидаем подтверждения покупателя
            </span>
          )}

        {deal.status === "active" &&
          isBuyer &&
          !deal.completionRequested && (
            <span className="text-xs text-gray-500">
              Ожидаем завершения сделки продавцом
            </span>
          )}

        {deal.status === "completed" && (
          alreadyRated ? (
            <span className="text-xs text-gray-500">
              Вы уже оставили отзыв
            </span>
          ) : (
            <button
              type="button"
              onClick={onRate}
              className="
                inline-flex items-center gap-1.5
                px-3 py-1.5 rounded-lg bg-yellow-500
                hover:bg-yellow-600 text-white
                text-xs font-medium transition
              "
            >
              <Star size={14} fill="currentColor" />
              Оставить отзыв
            </button>
          )
        )}
      </div>

      {deal.status === "cancelled" && (
        <div className="
          max-w-4xl mx-auto mt-2
          text-xs text-gray-500
        ">
          Причина:
          <span className="ml-1 font-medium text-gray-700">
            {CANCEL_REASONS[deal.cancelReason] || "Причина не указана"}
          </span>

          {deal.cancelReason === "other" &&
            deal.cancelComment && (
              <div className="mt-1 text-gray-500">
                {deal.cancelComment}
              </div>
            )}
        </div>
      )}
    </div>
  );
}
