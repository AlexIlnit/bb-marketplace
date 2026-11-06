import { Link, useNavigate } from "react-router-dom";
import ListingCard from "../listing/ListingCard";

export default function ListingsTab({
  user,
  listings,
  promotionCost,
  promotingListingId,
  onPromote,
  onDeleteClick,
}) {
  const navigate = useNavigate();

  return (
    <section>
      {/* Заголовок */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Мои объявления
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {listings.length} объявлений
          </p>
        </div>

        {!user?.isBlocked && (
          <Link
            to="/create-listing"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            + Добавить объявление
          </Link>
        )}
      </div>

      {/* Пустое состояние */}
      {listings.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
          <div className="mb-4 text-5xl">📦</div>

          <h3 className="text-lg font-semibold text-gray-900">
            У вас пока нет объявлений
          </h3>

          <p className="mb-5 mt-1 text-sm text-gray-500">
            Создайте первое объявление
          </p>

          {!user?.isBlocked && (
            <Link
              to="/create-listing"
              className="inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Создать объявление
            </Link>
          )}
        </div>
      ) : (
        /* Список объявлений */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing, index) => (
            <div
              key={listing._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <ListingCard
                listing={listing}
                priority={index === 0}
              />

              <div className="border-t border-gray-100 bg-gray-50/50 p-3">
                {/* Статус */}
                <div className="mb-3">
                  {listing.status === "pending" && (
                    <div className="flex items-center gap-2 rounded-xl border border-yellow-200 bg-yellow-50 px-3 py-2 text-xs font-medium text-yellow-700">
                      <span>⏳</span>
                      <span>На модерации</span>
                    </div>
                  )}

                  {listing.status === "approved" && (
                    <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                      <span>✓</span>
                      <span>Опубликовано</span>
                    </div>
                  )}

                  {listing.status === "rejected" && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      <span>✕</span>
                      <span>Отклонено модератором</span>
                    </div>
                  )}
                </div>

                {/* Продвижение */}
                {!user?.isBlocked &&
                  listing.status === "approved" &&
                  (
                    listing.isTop &&
                    listing.topUntil &&
                    new Date(listing.topUntil) > new Date()
                  ) ? (
                    <div className="mb-2 w-full rounded-xl border border-yellow-200 bg-yellow-50 py-2 text-center text-xs font-semibold text-yellow-700">
                      ⭐ Объявление в ТОП
                    </div>
                  ) : (
                    !user?.isBlocked &&
                    listing.status === "approved" && (
                      <button
                        type="button"
                        disabled={promotingListingId !== null}
                        onClick={() => onPromote(listing._id)}
                        className="mb-2 w-full rounded-xl bg-yellow-400 py-2.5 text-xs font-semibold text-yellow-950 transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {promotingListingId === listing._id
                          ? "⏳ Продвижение..."
                          : `⭐ Поднять в ТОП · ${promotionCost} баллов`}
                      </button>
                    )
                  )}

                {/* Основные действия */}
                <div className="grid grid-cols-2 gap-2">
                  {!user?.isBlocked && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/edit-listing/${listing._id}`)
                      }
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        listing.status === "rejected"
                          ? "bg-orange-50 text-orange-600 hover:bg-orange-100"
                          : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                      }`}
                    >
                      {listing.status === "rejected"
                        ? "Исправить"
                        : "Редактировать"}
                    </button>
                  )}

                  {!user?.isBlocked && (
                    <button
                      type="button"
                      onClick={() => onDeleteClick(listing)}
                      className="rounded-xl bg-red-50 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      Удалить
                    </button>
                  )}

                  {user?.isBlocked && (
                    <div className="col-span-2 rounded-xl bg-gray-100 py-2 text-center text-xs text-gray-400">
                      Управление недоступно
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}