export default function AuthRequiredModal({ onClose, onLogin, onRegister }) {
  return (
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-gray-900">
          Войдите в аккаунт
        </h2>

        <p className="mt-2 text-gray-600">
          Чтобы добавлять объявления в избранное, необходимо войти в аккаунт
          или зарегистрироваться.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onLogin}
            className="w-full rounded-xl bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            Войти
          </button>

          <button
            type="button"
            onClick={onRegister}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Зарегистрироваться
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-sm text-gray-500 hover:text-gray-700"
          >
            Продолжить без входа
          </button>
        </div>
      </div>
    </div>
  );
}