
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  TrendingDown,
  TrendingUp,
  X,
  Loader2,
  Tag,
} from "lucide-react";

import ListingCard from "../listing/ListingCard";

export default function ListingsTab({
  user,
  listings,
  promotionCost,
  promotingListingId,
  changingPriceListingId,
  onPromote,
  onChangePrice,
  onDeleteClick,
}) {
  const navigate = useNavigate();

  const [selectedListing, setSelectedListing] = useState(null);
  const [newPrice, setNewPrice] = useState("");
  const [priceError, setPriceError] = useState("");
  const [priceSaving, setPriceSaving] = useState(false);

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("ru-RU")} BYN`;

  // Открытие окна изменения цены
  const openPriceModal = (listing) => {
    setSelectedListing(listing);
    setNewPrice(String(listing.price));
    setPriceError("");
  };

  // Закрытие окна
  const closePriceModal = () => {
    if (priceSaving) return;

    setSelectedListing(null);
    setNewPrice("");
    setPriceError("");
  };

  // Изменение цены
  const handlePriceSubmit = async (event) => {
    event.preventDefault();

    if (!selectedListing || priceSaving) return;

    const currentPrice = Number(selectedListing.price);
    const nextPrice = Number(newPrice);

    if (
      newPrice.trim() === "" ||
      !Number.isFinite(nextPrice) ||
      nextPrice < 0
    ) {
      setPriceError("Введите корректную цену");
      return;
    }

    if (nextPrice === currentPrice) {
      setPriceError("Новая цена совпадает с текущей");
      return;
    }

    setPriceSaving(true);
    setPriceError("");

    try {
      await onChangePrice(selectedListing._id, nextPrice);

      setSelectedListing(null);
      setNewPrice("");
      setPriceError("");
    } catch (error) {
      setPriceError(
        error?.response?.data?.message ||
          error?.message ||
          "Не удалось изменить цену. Попробуйте ещё раз."
      );
    } finally {
      setPriceSaving(false);
    }
  };

  const currentPrice = Number(selectedListing?.price || 0);
  const previewPrice = Number(newPrice);

  const isPriceValid =
    newPrice.trim() !== "" &&
    Number.isFinite(previewPrice) &&
    previewPrice >= 0 &&
    previewPrice !== currentPrice;

  const isPriceReduced =
    isPriceValid && previewPrice < currentPrice;

  const isPriceIncreased =
    isPriceValid && previewPrice > currentPrice;

  const discountAmount = currentPrice - previewPrice;

  const discountPercent =
    currentPrice > 0
      ? Math.round((discountAmount / currentPrice) * 100)
      : 0;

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

                {/* Управление ценой */}
                {!user?.isBlocked &&
                  listing.status === "approved" && (
                    <div className="mb-3 rounded-xl border border-blue-100 bg-white p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">
                          Текущая цена
                        </span>

                        <span className="text-sm font-bold text-gray-900">
                          {formatPrice(listing.price)}
                        </span>
                      </div>

                      {Number(listing.previousPrice) > Number(listing.price) &&
                        listing.priceChangedAt && (
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs text-green-600">
                              Снижение цены
                            </span>

                            <span className="text-xs font-bold text-green-600">
                              −{Math.round(
                                ((listing.previousPrice - listing.price) /
                                  listing.previousPrice) *
                                  100
                              )}%
                            </span>
                          </div>
                        )}

                      <button
                        type="button"
                        onClick={() => openPriceModal(listing)}
                        disabled={changingPriceListingId !== null}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-50 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Tag size={15} />
                        Изменить цену
                      </button>
                    </div>
                  )}

                {/* Продвижение */}
                {!user?.isBlocked &&
                  listing.status === "approved" &&
                  listing.isTop &&
                  listing.topUntil &&
                  new Date(listing.topUntil) > new Date() ? (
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

      {/* Окно изменения цены */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-130 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePriceModal();
            }
          }}
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={closePriceModal}
              disabled={priceSaving}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              aria-label="Закрыть"
            >
              <X size={20} />
            </button>

            <form onSubmit={handlePriceSubmit}>
              <div className="p-6 sm:p-7">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
                  <Tag className="h-6 w-6 text-blue-600" />
                </div>

                <h3 className="text-xl font-bold text-slate-900">
                  Изменение цены
                </h3>

                <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                  {selectedListing.title}
                </p>

                <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <span className="text-xs text-gray-500">
                    Текущая цена
                  </span>

                  <div className="mt-1 text-xl font-bold text-gray-900">
                    {formatPrice(currentPrice)}
                  </div>
                </div>

                <label className="mt-5 block text-sm font-semibold text-gray-700">
                  Новая цена, BYN
                </label>

                <div className="relative mt-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={newPrice}
                    onChange={(event) => {
                      setNewPrice(event.target.value);
                      setPriceError("");
                    }}
                    disabled={priceSaving}
                    autoFocus
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-16 text-lg font-bold text-gray-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100"
                    placeholder="Введите цену"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                    BYN
                  </span>
                </div>

                {/* Предварительный результат */}
                {isPriceReduced && (
                  <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                    <div className="flex items-center gap-2 font-semibold text-green-700">
                      <TrendingDown size={18} />
                      Цена будет снижена
                    </div>

                    <div className="mt-2 text-sm text-green-800">
                      Экономия покупателя:{" "}
                      <strong>{formatPrice(discountAmount)}</strong>
                    </div>

                    <div className="mt-1 text-sm text-green-800">
                      Скидка:{" "}
                      <strong>{discountPercent}%</strong>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-green-700">
                      Объявление автоматически появится в разделе
                      «Ценопад ZEO».
                    </p>
                  </div>
                )}

                {isPriceIncreased && (
                  <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <div className="flex items-center gap-2 font-semibold text-orange-700">
                      <TrendingUp size={18} />
                      Цена будет повышена
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-orange-800">
                      Объявление автоматически исчезнет из раздела
                      «Ценопад ZEO».
                    </p>
                  </div>
                )}

                {priceError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                    {priceError}
                  </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={closePriceModal}
                    disabled={priceSaving}
                    className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Отмена
                  </button>

                  <button
                    type="submit"
                    disabled={!isPriceValid || priceSaving}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      isPriceReduced
                        ? "bg-green-600 hover:bg-green-700"
                        : isPriceIncreased
                          ? "bg-orange-600 hover:bg-orange-700"
                          : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {priceSaving ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Сохранение...
                      </>
                    ) : isPriceReduced ? (
                      <>
                        <TrendingDown size={17} />
                        Снизить цену
                      </>
                    ) : isPriceIncreased ? (
                      <>
                        <TrendingUp size={17} />
                        Повысить цену
                      </>
                    ) : (
                      "Изменить цену"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
