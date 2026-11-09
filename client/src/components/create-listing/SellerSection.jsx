import { UserRound, Phone } from "lucide-react";

export default function SellerSection({
  sectionRef,
  sectionNumber,
  user,
}) {
  return (
    <section
      ref={sectionRef}
      className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {sectionNumber}
        </span>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Информация о продавце
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Данные вашего аккаунта
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-600">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound size={21} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">
            {user?.name || "Пользователь"}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
            <Phone size={13} />
            {user?.phone || "Телефон не указан"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
          Ваш профиль
        </span>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Информация о продавце берётся из вашего профиля. При необходимости
        обновите её в настройках аккаунта.
      </p>
    </section>
  );
}