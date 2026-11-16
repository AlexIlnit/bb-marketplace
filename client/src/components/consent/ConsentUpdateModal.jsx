
import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import api from "../../api/axios";
import PrivacyContent from "./PrivacyContent";
import {
  ShieldCheck,
  FileText,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function ConsentUpdateModal() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const updateUser = useAuthStore((state) => state.updateUser);

  const [requiresUpdate, setRequiresUpdate] = useState(false);
  const [checking, setChecking] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [checkError, setCheckError] = useState("");
  const [showPolicy, setShowPolicy] = useState(false);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);

  useEffect(() => {
    if (!user || !token) {
      setRequiresUpdate(false);
      setShowPolicy(false);
      setScrolledToEnd(false);
      setError("");
      setCheckError("");
      return;
    }

    let cancelled = false;

    const checkConsent = async () => {
      setChecking(true);
      setCheckError("");

      try {
        const { data } = await api.get("/users/consent-status");

        if (!cancelled) {
          setRequiresUpdate(Boolean(data.requiresUpdate));
          setShowPolicy(false);
          setScrolledToEnd(false);
        }
      } catch (err) {
        console.error("Ошибка проверки согласия:", err);

        if (!cancelled) {
          setCheckError(
            "Не удалось проверить актуальность согласия."
          );
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    };

    checkConsent();

    return () => {
      cancelled = true;
    };
  }, [user?._id, token]);

  const handleScroll = (event) => {
    const element = event.currentTarget;

    const isAtEnd =
      element.scrollHeight - element.scrollTop -
        element.clientHeight <= 20;

    if (isAtEnd) {
      setScrolledToEnd(true);
    }
  };

  const handleAccept = async () => {
    if (accepting || !scrolledToEnd) return;

    setAccepting(true);
    setError("");

    try {
      const { data } = await api.post("/users/accept-consent", {
        confirmed: true,
      });

      updateUser({
        acceptedTerms: data.acceptedTerms,
        acceptedTermsVersion: data.acceptedTermsVersion,
        acceptedTermsDate: data.acceptedTermsDate,
        consentStatus: "accepted",
        consentWithdrawnAt: null,
      });

      setRequiresUpdate(false);
      setShowPolicy(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Не удалось сохранить согласие. Попробуйте ещё раз."
      );
    } finally {
      setAccepting(false);
    }
  };

  if (!user || !token || checking || !requiresUpdate) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/70 p-3 sm:p-5 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="shrink-0 bg-linear-to-br from-[#031238] to-[#172e59] px-5 py-5 text-white sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold sm:text-xl">
                Обновление политики
              </h2>

              <p className="mt-1 text-sm text-blue-100">
                Необходимо ознакомиться с новой редакцией
              </p>
            </div>
          </div>
        </div>

        {!showPolicy ? (
          <div className="p-6">
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex gap-3">
                <FileText
                  className="shrink-0 text-blue-700"
                  size={22}
                />

                <div>
                  <h3 className="font-semibold text-slate-800">
                    Политика обработки персональных данных
                  </h3>

                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Мы обновили документ, регулирующий обработку
                    персональных данных пользователей ZEO.
                    Пожалуйста, ознакомьтесь с новой редакцией.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPolicy(true);
                setScrolledToEnd(false);
                setError("");
              }}
              className="mt-5 w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
            >
              Прочитать политику
            </button>
          </div>
        ) : (
          <>
            <div
              onScroll={handleScroll}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7"
            >
              <PrivacyContent />
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-white p-4 sm:px-7">
              {scrolledToEnd ? (
                <div className="mb-3 flex items-center justify-center gap-2 text-sm font-medium text-emerald-700">
                  <CheckCircle2 size={18} />
                  Документ прочитан до конца
                </div>
              ) : (
                <p className="mb-3 text-center text-xs text-slate-500">
                  Прокрутите документ до конца, чтобы продолжить.
                </p>
              )}

              {error && (
                <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleAccept}
                disabled={!scrolledToEnd || accepting}
                className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {accepting
                  ? "Сохранение..."
                  : "Подтверждаю согласие"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowPolicy(false);
                  setError("");
                }}
                className="mt-2 w-full rounded-xl border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Назад
              </button>
            </div>
          </>
        )}

        {checkError && (
          <div className="border-t border-red-100 bg-red-50 p-3 text-center text-sm text-red-700">
            <AlertCircle className="mr-1 inline" size={16} />
            {checkError}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ml-2 font-semibold underline"
            >
              Повторить
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
