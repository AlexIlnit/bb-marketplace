
import { Navigate, useLocation } from "react-router-dom";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore(
    (state) => state.authStatus
  );
  const restoreSession = useAuthStore(
    (state) => state.restoreSession
  );

  // Ждём ответа сервера при восстановлении сессии.
  if (authStatus === "checking") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <LoaderCircle
          size={36}
          className="animate-spin text-blue-600"
        />
        <p className="text-sm font-medium text-slate-500">
          Проверяем авторизацию...
        </p>
      </div>
    );
  }

  // При сетевой ошибке даём возможность повторить проверку.
  if (authStatus === "error") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <ShieldAlert
          size={42}
          className="mb-4 text-amber-500"
        />

        <h2 className="text-xl font-bold text-slate-900">
          Не удалось проверить авторизацию
        </h2>

        <p className="mt-2 max-w-md text-sm text-slate-500">
          Проверьте подключение к интернету и попробуйте ещё раз.
          Ваша сохранённая сессия пока не удалена.
        </p>

        <button
          type="button"
          onClick={() => restoreSession()}
          className="mt-6 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
        >
          Повторить проверку
        </button>
      </div>
    );
  }

  // Только подтверждённая сервером сессия даёт доступ.
  if (
    authStatus !== "authenticated" ||
    !user
  ) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        }}
      />
    );
  }

  return children;
}
