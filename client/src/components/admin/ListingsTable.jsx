import { useState } from "react";

import {
  approveListing,
  rejectListing,
  deleteListing,
} from "../../api/adminApi";

import AdminImageSlider from "./AdminImageSlider";

export default function ListingsTable({
  listings,
  reload,
}) {
  const [search, setSearch] = useState("");

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
            Одобрено
          </span>
        );

      case "rejected":
        return (
          <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">
            Отклонено
          </span>
        );

      default:
        return (
          <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full">
            Модерация
          </span>
        );
    }
  };

  // Поиск по имени пользователя, названию объявления и цене
  const filteredListings = listings.filter((l) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const title = String(l.title || "").toLowerCase();
    const userName = String(l.user?.name || "").toLowerCase();
    const price = String(l.price ?? "").toLowerCase();

    return (
      title.includes(query) ||
      userName.includes(query) ||
      price.includes(query)
    );
  });

  return (
    <div>
      {/* Поиск */}
      <div className="mb-4">
        <div className="relative">
          <input
            id="setSearch"
            name="setSearch"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию, имени или цене..."
            className="
              w-full
              rounded-xl
              border
              border-gray-200
              bg-white
              px-4
              py-3
              pr-10
              text-sm
              text-gray-800
              outline-none
              transition
              focus:border-blue-500
              focus:ring-2
              focus:ring-blue-100
            "
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-gray-400
                hover:text-gray-700
              "
              aria-label="Очистить поиск"
            >
              ✕
            </button>
          )}
        </div>

        {/* Количество найденных */}
        <div className="mt-2 text-xs text-gray-500">
          {search.trim()
            ? `Найдено: ${filteredListings.length}`
            : `Всего объявлений: ${listings.length}`}
        </div>
      </div>

      {/* Нет объявлений */}
      {!listings.length && (
        <div className="bg-white rounded-xl p-4 text-gray-500">
          Нет объявлений
        </div>
      )}

      {/* Ничего не найдено */}
      {listings.length > 0 && filteredListings.length === 0 && (
        <div className="bg-white rounded-xl p-6 text-center text-gray-500">
          По вашему запросу ничего не найдено
        </div>
      )}

      {/* Список */}
      {filteredListings.length > 0 && (
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-4
            gap-4
          "
        >
          {filteredListings.map((l) => (
            <div
              key={l._id}
              className="
                bg-white
                rounded-xl
                shadow-sm
                overflow-hidden
                border
              "
            >
              {/* Фото */}
              <div className="relative">
                <div className="h-40">
                  <AdminImageSlider images={l.images} />
                </div>

                <div className="absolute top-2 right-2">
                  {getStatusBadge(l.status)}
                </div>
              </div>

              {/* Контент */}
              <div className="p-3">
                <h3 className="font-semibold text-sm line-clamp-1">
                  {l.title}
                </h3>

                <p className="text-blue-600 font-bold text-lg">
                  {l.price} BYN
                </p>

                <div className="mt-2 text-xs text-gray-600 space-y-1">
                  <p>
                    📍 {l.city || "Не указан"}
                  </p>

                  <p>
                    👤 {l.user?.name || "Неизвестно"}
                  </p>

                  <p>
                    🖼 {l.images?.length || 0} фото
                  </p>

                  <p>
                    📅{" "}
                    {new Date(
                      l.createdAt
                    ).toLocaleDateString("ru-RU")}
                  </p>
                </div>

                {l.description && (
                  <p className="mt-2 text-xs text-gray-500 line-clamp-2">
                    {l.description}
                  </p>
                )}

                {/* Кнопки */}
                <div className="grid grid-cols-3 gap-2 mt-3">
                  <button
                    onClick={async () => {
                      await approveListing(l._id);
                      reload();
                    }}
                    className="
                      bg-green-600
                      text-white
                      text-xs
                      py-2
                      rounded-lg
                    "
                  >
                    ✓
                  </button>

                  <button
                    onClick={async () => {
                      await rejectListing(l._id);
                      reload();
                    }}
                    className="
                      bg-yellow-500
                      text-white
                      text-xs
                      py-2
                      rounded-lg
                    "
                  >
                    ✕
                  </button>

                  <button
                    onClick={async () => {
                      if (!window.confirm("Удалить?"))
                        return;

                      await deleteListing(l._id);
                      reload();
                    }}
                    className="
                      bg-red-600
                      text-white
                      text-xs
                      py-2
                      rounded-lg
                    "
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
