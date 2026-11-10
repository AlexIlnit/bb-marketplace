
import { useState } from "react";
import { X } from "lucide-react";
import { CANCEL_REASONS } from "./chatConstants";

export default function CancelDealModal({
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason || submitting) return;

    try {
      setSubmitting(true);
      await onConfirm(reason, comment);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="
      fixed inset-0 z-50 bg-black/40
      backdrop-blur-[2px] flex items-center
      justify-center p-4
    ">
      <div className="
        w-full max-w-md bg-white rounded-2xl
        shadow-2xl overflow-hidden
      ">
        <div className="
          flex items-center justify-between
          px-5 py-4 border-b
        ">
          <div>
            <h2 className="font-semibold text-gray-900">
              Отменить сделку
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Укажите причину отмены
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Закрыть окно"
            className="
              w-8 h-8 rounded-full flex items-center
              justify-center hover:bg-gray-100
              text-gray-400 transition
            "
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <div className="space-y-2">
            {Object.entries(CANCEL_REASONS).map(
              ([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setReason(value)}
                  className={`
                    w-full text-left px-4 py-3 rounded-xl
                    border text-sm transition
                    ${
                      reason === value
                        ? "border-red-500 bg-red-50 text-red-700"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700"
                    }
                  `}
                >
                  {label}
                </button>
              )
            )}
          </div>

          {reason === "other" && (
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Опишите причину..."
              rows={4}
              className="
                w-full mt-3 border border-gray-200
                rounded-xl p-3 text-sm resize-none
                outline-none focus:border-red-400
                focus:ring-2 focus:ring-red-100
              "
            />
          )}
        </div>

        <div className="px-5 py-4 bg-gray-50 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="
              flex-1 h-11 rounded-xl bg-white
              border border-gray-200 text-sm
              font-medium text-gray-700
              hover:bg-gray-100 transition
              disabled:opacity-50
            "
          >
            Не отменять
          </button>

          <button
            type="button"
            disabled={!reason || submitting}
            onClick={handleSubmit}
            className="
              flex-1 h-11 rounded-xl bg-red-600
              hover:bg-red-700 disabled:bg-gray-200
              disabled:text-gray-400 text-white
              text-sm font-medium transition
            "
          >
            {submitting ? "Отмена..." : "Отменить сделку"}
          </button>
        </div>
      </div>
    </div>
  );
}
