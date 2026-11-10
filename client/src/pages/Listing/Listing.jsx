import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart, ImageOff, Flag } from "lucide-react";

import { getListingById } from "../../api/listingApi";
import MainLayout from "../../layouts/MainLayout";
import api from "../../api/axios";
import { useFavoriteStore } from "../../store/favoriteStore";
import { categoryCharacteristics } from "../../data/categoryCharacteristics";
import { useAuthStore } from "../../store/authStore";
import SEO from "../../components/seo/Seo";
import { slugify } from "../../utils/slugify";

export default function Listing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [showReportModal, setShowReportModal] = useState(false);
const [reportReason, setReportReason] = useState("");
const [reportDetails, setReportDetails] = useState("");
const [reportSubmitting, setReportSubmitting] = useState(false);
const [reportMessage, setReportMessage] = useState("");
const [reportSuccess, setReportSuccess] = useState(false);

const reportReasons = [
  "Мошенничество или обман",
  "Неверная информация",
  "Подозрительно низкая цена",
  "Запрещённый товар или услуга",
  "Дубликат объявления",
  "Неприемлемое содержание",
  "Другая причина",
];

const user = useAuthStore((state) => state.user);

const isOwnListing =
  Boolean(user?._id) &&
  Boolean(listing?.user?._id) &&
  String(user._id) === String(listing.user._id);

  const favorites = useFavoriteStore((state) => state.favorites);
  const toggleFavorite = useFavoriteStore(
    (state) => state.toggleFavorite
  );

  const validFavorites = favorites.filter(
    (fav) => fav?.listing?._id
  );

  const isFavorite = listing
    ? validFavorites.some(
        (fav) => fav.listing._id === listing._id
      )
    : false;

  useEffect(() => {
  let cancelled = false;

  const loadListing = async () => {
    try {
      setLoading(true);

      const { data } = await getListingById(id);

      if (cancelled) return;

      setListing(data);

// Формируем правильный SEO URL
const slug = slugify(data.title);
const canonicalPath = `/listing/${data._id}/${slug}`;

const currentPath = window.location.pathname.replace(/\/+$/, "");

if (currentPath !== canonicalPath) {
  navigate(canonicalPath, { replace: true });
}

setCurrentImage(0);
setShowPhone(false);
    } catch (error) {
      if (!cancelled) {
        console.error("Ошибка загрузки объявления:", error);
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadListing();

  return () => {
    cancelled = true;
  };
}, [id]);

// =========================
// ИСТОРИЯ ПРОСМОТРОВ
// =========================

useEffect(() => {
  if (!listing?._id) return;

  try {
    const saved = JSON.parse(
      localStorage.getItem("bb_recently_viewed") || "[]"
    );

    const history = Array.isArray(saved) ? saved : [];

    const updated = [
      listing,
      ...history.filter(
        (item) => item?._id !== listing._id
      ),
    ].slice(0, 8);

    localStorage.setItem(
      "bb_recently_viewed",
      JSON.stringify(updated)
    );
  } catch (error) {
    console.error(
      "Не удалось сохранить историю просмотров:",
      error
    );
  }
}, [listing]);

  // =========================
  // ЗАГРУЗКА
  // =========================

  if (loading) {
    return (
      <MainLayout>
        <div className="p-10 text-center">
          Загрузка...
        </div>
      </MainLayout>
    );
  }

  if (!listing) {
    return (
      <MainLayout>
        <div className="p-10 text-center">
          Объявление не найдено
        </div>
      </MainLayout>
    );
  }

  // =========================
  // SEO
  // =========================

  const title = `${listing.title} — ${listing.price} BYN | Маркетплейс`;

  const description =
    listing.description?.slice(0, 150) ||
    "Смотрите объявление на маркетплейсе";

  const canonicalPath = `/listing/${listing._id}/${slugify(listing.title)}`;
const url = `${window.location.origin}${canonicalPath}`;

  // =========================
  // ФОТО
  // =========================

  const images = listing.images || [];
  const image = images[0];

  // =========================
  // ХАРАКТЕРИСТИКИ
  // =========================

  const rawCharacteristics = listing.characteristics || {};

  const characteristics =
    rawCharacteristics instanceof Map
      ? Object.fromEntries(rawCharacteristics)
      : rawCharacteristics;

  const characteristicConfig =
    listing.category?.slug
      ? categoryCharacteristics[listing.category.slug]
      : null;

  // =========================
  // АВТОРИЗАЦИЯ
  // =========================

  const requireAuth = () => {
    if (!user?._id) {
      setShowAuthModal(true);
      return false;
    }

    return true;
  };

  // =========================
  // ИЗБРАННОЕ
  // =========================

  const handleFavorite = (e) => {
    e.stopPropagation();

    if (!requireAuth()) {
      return;
    }

    toggleFavorite(listing._id);
  };

  // =========================
  // ЧАТ
  // =========================

  const handleChat = async () => {
    if (!requireAuth()) {
      return;
    }

    try {
      const { data } = await api.post("/chat/conversation", {
        userId: listing.user?._id,
        listingId: listing._id,
      });

      navigate("/messages", {
        state: {
          conversationId: data._id,
        },
      });
    } catch (err) {
      console.error("Ошибка создания чата:", err);
    }
  };

  // =========================
  // ТЕЛЕФОН
  // =========================

  const handleShowPhone = () => {
    if (!requireAuth()) {
      return;
    }

    setShowPhone(true);
  };

  const handleReportSubmit = async (e) => {
  e.preventDefault();

  if (!requireAuth()) return;

  if (!reportReason) {
    setReportMessage("Выберите причину жалобы");
    return;
  }

  try {
    setReportSubmitting(true);
    setReportMessage("");

    await api.post("/reports", {
      listingId: listing._id,
      reason: reportReason,
      details: reportDetails.trim(),
    });

    setReportSuccess(true);
    setReportMessage("Жалоба успешно отправлена. Спасибо за помощь!");
    setReportReason("");
    setReportDetails("");
  } catch (error) {
    console.error("Ошибка отправки жалобы:", error);

    setReportMessage(
      error.response?.data?.message ||
      "Не удалось отправить жалобу. Попробуйте позже."
    );
  } finally {
    setReportSubmitting(false);
  }
};

  return (
    <MainLayout>
      <SEO
        title={title}
        description={description}
        image={image}
        url={url}
      />

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid md:grid-cols-2 gap-8">

          {/* ========================================= */}
          {/* ФОТО */}
          {/* ========================================= */}

          <div className="w-full min-w-0">

            {/* Основное фото */}
            <div
              className="
                relative
                w-full
                aspect-4/3
                sm:aspect-3/2
                overflow-hidden
                rounded-xl
                bg-gray-100
              "
            >

              {/* Избранное */}
              <button
                type="button"
                aria-label={
                  isFavorite
                    ? "Убрать из избранного"
                    : "Добавить в избранное"
                }
                onClick={handleFavorite}
                className="
                  absolute
                  top-3
                  right-3
                  sm:top-4
                  sm:right-4
                  bg-white
                  p-2
                  sm:p-2.5
                  rounded-full
                  shadow-lg
                  z-20
                  hover:scale-105
                  active:scale-95
                  transition
                "
              >
                <Heart
                  size={20}
                  aria-hidden="true"
                  fill={isFavorite ? "red" : "none"}
                  color={isFavorite ? "red" : "#374151"}
                />
              </button>

              {images.length > 0 ? (
                <>
                  {/* Основное изображение */}
                  <img
                    src={images[currentImage]}
                    alt={`${listing.title} — фото ${
                      currentImage + 1
                    }`}
                    className="
                      absolute
                      inset-0
                      w-full
                      h-full
                      object-cover
                    "
                  />

                  {/* Назад */}
                  {images.length > 1 && (
                    <button
                      type="button"
                      aria-label="Предыдущее фото"
                      onClick={(e) => {
                        e.stopPropagation();

                        setCurrentImage((prev) =>
                          prev === 0
                            ? images.length - 1
                            : prev - 1
                        );
                      }}
                      className="
                        absolute
                        left-2
                        sm:left-3
                        top-1/2
                        -translate-y-1/2
                        w-8
                        h-8
                        sm:w-10
                        sm:h-10
                        rounded-full
                        bg-white/90
                        shadow-md
                        flex
                        items-center
                        justify-center
                        text-xl
                        sm:text-2xl
                        text-gray-700
                        hover:bg-white
                        active:scale-95
                        transition
                        z-10
                      "
                    >
                      ‹
                    </button>
                  )}

                  {/* Вперед */}
                  {images.length > 1 && (
                    <button
                      type="button"
                      aria-label="Следующее фото"
                      onClick={(e) => {
                        e.stopPropagation();

                        setCurrentImage((prev) =>
                          prev === images.length - 1
                            ? 0
                            : prev + 1
                        );
                      }}
                      className="
                        absolute
                        right-2
                        sm:right-3
                        top-1/2
                        -translate-y-1/2
                        w-8
                        h-8
                        sm:w-10
                        sm:h-10
                        rounded-full
                        bg-white/90
                        shadow-md
                        flex
                        items-center
                        justify-center
                        text-xl
                        sm:text-2xl
                        text-gray-700
                        hover:bg-white
                        active:scale-95
                        transition
                        z-10
                      "
                    >
                      ›
                    </button>
                  )}

                  {/* Счётчик на мобильном */}
                  {images.length > 1 && (
                    <div
                      className="
                        absolute
                        bottom-3
                        left-1/2
                        -translate-x-1/2
                        px-2.5
                        py-1
                        rounded-full
                        bg-black/50
                        text-white
                        text-xs
                        font-medium
                        z-10
                        sm:hidden
                      "
                    >
                      {currentImage + 1} / {images.length}
                    </div>
                  )}

                  {/* Точки */}
                  {images.length > 1 && (
                    <div
                      className="
                        hidden
                        sm:flex
                        absolute
                        bottom-3
                        left-1/2
                        -translate-x-1/2
                        gap-1.5
                        z-10
                      "
                    >
                      {images.map((_, index) => (
                        <div
                          key={index}
                          className={`
                            w-2
                            h-2
                            rounded-full
                            transition
                            ${
                              currentImage === index
                                ? "bg-white scale-110"
                                : "bg-white/50"
                            }
                          `}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* Заглушка */
                <div
                  className="
                    absolute
                    inset-0
                    flex
                    flex-col
                    items-center
                    justify-center
                    bg-linear-to-br
                    from-gray-100
                    via-gray-50
                    to-gray-200
                    text-gray-400
                    px-4
                    text-center
                  "
                >
                  <div
                    className="
                      w-16
                      h-16
                      sm:w-20
                      sm:h-20
                      rounded-3xl
                      bg-white
                      shadow-sm
                      flex
                      items-center
                      justify-center
                      mb-3
                      sm:mb-4
                    "
                  >
                    <ImageOff
                      size={32}
                      className="text-gray-300"
                      strokeWidth={1.5}
                    />
                  </div>

                  <span className="text-sm font-medium text-gray-400">
                    Фото отсутствует
                  </span>

                  <span className="text-xs text-gray-300 mt-1">
                    Продавец не добавил фотографию
                  </span>
                </div>
              )}
            </div>

            {/* Превью */}
            {images.length > 1 && (
              <div
                className="
                  mt-2
                  sm:mt-3
                  flex
                  gap-2
                  overflow-x-auto
                  pb-1
                  scrollbar-thin
                  snap-x
                  snap-mandatory
                "
                style={{
                  WebkitOverflowScrolling: "touch",
                }}
              >
                {images.map((img, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Показать фото ${
                      index + 1
                    }`}
                    onClick={() => setCurrentImage(index)}
                    className={`
                      relative
                      shrink-0
                      snap-start
                      w-14
                      h-14
                      sm:w-16
                      sm:h-16
                      rounded-lg
                      overflow-hidden
                      border-2
                      transition
                      active:scale-95
                      ${
                        currentImage === index
                          ? "border-blue-600"
                          : "border-transparent hover:border-gray-300"
                      }
                    `}
                  >
                    <img
                      src={img}
                      alt=""
                      loading="lazy"
                      className="
                        w-full
                        h-full
                        object-cover
                      "
                    />

                    {currentImage !== index && (
                      <div className="absolute inset-0 bg-black/10" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ========================================= */}
          {/* ИНФОРМАЦИЯ */}
          {/* ========================================= */}

          <div>

            {/* Заголовок */}
            <h1 className="text-2xl font-bold text-black mb-4">
              {listing.title}
            </h1>

            {/* Цена */}
            <p
              className={`text-2xl font-bold mb-6 ${
                Number(listing.price) === 0
                  ? "text-green-600"
                  : "text-blue-600"
              }`}
            >
              {Number(listing.price) === 0
                ? "Бесплатно"
                : `${Number(
                    listing.price
                  ).toLocaleString("ru-RU")} BYN`}
            </p>

            {/* Основная информация */}
            <div className="space-y-3 text-gray-600">
              <p>
                📍 {listing.city}
              </p>

              <p>
                🏷️ {listing.category?.name}
              </p>

              <div className="text-xs text-gray-500 mt-1">
                {listing.condition === "new"
                  ? "🆕 Новое"
                  : "♻️ Б/У"}
              </div>

              <div className="text-xs text-gray-500">
                {listing.sellerType === "company"
                  ? "🏢 Компания"
                  : "👤 Частное лицо"}
              </div>
            </div>

            {/* ========================================= */}
            {/* СПОСОБЫ СВЯЗИ */}
            {/* ========================================= */}

            <div className="mt-6">

              {/* ЧАТ */}
              {listing.allowChat !== false && (
                <button
                  type="button"
                  onClick={handleChat}
                  className="
                    w-full
                    bg-blue-600
                    hover:bg-blue-700
                    text-white
                    py-3
                    rounded-xl
                    font-semibold
                    transition
                  "
                >
                  💬 Написать продавцу
                </button>
              )}

              {/* ТЕЛЕФОН */}
              {listing.showPhone !== false &&
                listing.user?.phone && (
                  <>
                    {!showPhone ? (
                      <button
                        type="button"
                        onClick={handleShowPhone}
                        className="
                          mt-3
                          w-full
                          bg-green-600
                          hover:bg-green-700
                          text-white
                          py-3
                          rounded-xl
                          font-semibold
                          transition
                        "
                      >
                        📞 Показать телефон
                      </button>
                    ) : (
                      <a
                        href={`tel:${listing.user.phone}`}
                        className="
                          mt-3
                          w-full
                          flex
                          items-center
                          justify-center
                          bg-green-600
                          hover:bg-green-700
                          text-white
                          py-3
                          rounded-xl
                          font-semibold
                          transition
                        "
                      >
                        📞 {listing.user.phone}
                      </a>
                    )}
                  </>
                )}

              {/* НЕТ СПОСОБОВ СВЯЗИ */}
              {listing.allowChat === false &&
                listing.showPhone === false && (
                  <div className="mt-8 p-4 rounded-xl bg-gray-50 border border-gray-200 text-center">
                    <div className="text-gray-500 text-sm">
                      Продавец не указал способы связи
                    </div>
                  </div>
                )}
            </div>

            {/* ========================================= */}
            {/* КАРТОЧКА ПРОДАВЦА */}
            {/* ========================================= */}

            <Link
              to={`/user/${listing.user?._id}`}
              className="
                block
                mt-6
                border
                rounded-2xl
                p-4
                bg-white
                shadow-sm
                hover:shadow-md
                transition
              "
            >
              <div className="flex items-center gap-4">

                {/* Аватар */}
                <img
                  src={
                    listing.user?.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      listing.user?.name || "User"
                    )}`
                  }
                  alt={
                    listing.user?.name ||
                    "Пользователь"
                  }
                  className="
                    w-16
                    h-16
                    rounded-full
                    object-cover
                    border
                  "
                />

                <div className="min-w-0">

                  {/* Имя + рейтинг */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-semibold text-lg">
                      {listing.user?.name}
                    </div>

                    <div className="flex items-center gap-1">
                      {listing.user?.rating?.count > 0 ? (
                        <>
                          <span className="text-yellow-500">
                            ★
                          </span>

                          <span className="text-sm font-medium">
                            {Number(
                              listing.user.rating.average || 0
                            ).toFixed(1)}
                          </span>

                          <span className="text-xs text-gray-500">
                            ({listing.user.rating.count})
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-gray-500">
                          Нет отзывов
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Объявления */}
                  <div className="text-gray-500 text-sm mt-1">
                    Объявлений:{" "}
                    {listing.sellerListingsCount || 0}
                  </div>

                  {/* Профиль */}
                  <div className="text-blue-600 text-sm mt-1">
                    Смотреть профиль →
                  </div>
                </div>
              </div>
            </Link>

          </div>
        </div>

        {/* ========================================= */}
        {/* ОПИСАНИЕ */}
        {/* ========================================= */}

        <div className="mt-10 bg-white rounded-2xl border border-gray-200 overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200">
            <h2 className="text-2xl font-bold">
              Описание
            </h2>
          </div>

          <div className="px-6 py-5">
            <p className="leading-7 text-gray-700 whitespace-pre-line">
              {listing.description}
            </p>
          </div>
        </div>

        {/* ========================================= */}
        {/* ХАРАКТЕРИСТИКИ */}
        {/* ========================================= */}

        {characteristicConfig && (
          <div className="mt-10 bg-white rounded-2xl border border-gray-200 overflow-hidden">

            <div className="px-6 py-5 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {characteristicConfig.title}
              </h2>
            </div>

            {Object.keys(characteristics).length > 0 ? (
              <div className="px-6">

                {characteristicConfig.fields.map(
                  (field, index) => {
                    const value =
                      characteristics[field.name];

                    if (
                      value === undefined ||
                      value === null ||
                      String(value).trim() === ""
                    ) {
                      return null;
                    }

                    return (
                      <div
                        key={field.name}
                        className={`
                          flex
                          items-center
                          min-h-13
                          gap-6
                          ${
                            index !==
                            characteristicConfig.fields.length - 1
                              ? "border-b border-dashed border-gray-200"
                              : ""
                          }
                        `}
                      >
                        <div className="w-1/2 text-sm text-gray-500">
                          {field.label}
                        </div>

                        <div className="w-1/2 text-sm font-medium text-gray-900">
                          <span>{value}</span>

                          {field.unit && (
                            <span className="ml-1 text-gray-500 font-normal">
                              {field.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}

              </div>
            ) : (
              <div className="px-6 py-5">
                <p className="text-sm text-gray-500">
                  Характеристики не указаны
                </p>
              </div>
            )}
          </div>
        )}

        {/* ========================================= */}
        {/* О ПРОДАВЦЕ */}
        {/* ========================================= */}

        <div className="mt-10 bg-white rounded-2xl border border-gray-200 overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">
              О продавце
            </h2>
          </div>

          <div className="px-6 py-5">

            {/* Профиль */}
            <div className="flex items-center gap-4 pb-5 border-b border-gray-100">

              <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">

                {listing.user?.avatar ? (
                  <img
                    src={listing.user.avatar}
                    alt={
                      listing.user.name ||
                      "Продавец"
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-semibold text-gray-400">
                    {listing.user?.name
                      ?.charAt(0)
                      ?.toUpperCase() || "?"}
                  </span>
                )}
              </div>

              <div className="min-w-0">

                <div className="font-semibold text-gray-900 truncate">
                  {listing.user?.name || "Продавец"}
                </div>

                {listing.user?.rating?.count > 0 && (
                  <div className="flex items-center gap-2 mt-1">

                    <span className="text-yellow-500">
                      ★
                    </span>

                    <span className="text-sm font-medium text-gray-900">
                      {Number(
                        listing.user.rating.average || 0
                      ).toFixed(1)}
                    </span>

                    <span className="text-sm text-gray-500">
                      (
                      {listing.user.rating.count}
                      {" "}
                      {listing.user.rating.count === 1
                        ? "отзыв"
                        : "отзывов"}
                      )
                    </span>

                  </div>
                )}

              </div>
            </div>

            {/* Информация */}
            <div className="mt-2 max-w-xl">

              {/* Тип продавца */}
              <div className="flex flex-col gap-1 py-3 border-b border-dashed border-gray-200 sm:flex-row sm:items-center sm:gap-6">

                <span className="w-auto shrink-0 text-sm text-gray-500 sm:w-44">
                  Тип продавца
                </span>

                <span className="text-sm font-medium text-gray-900">
                  {listing.sellerType === "company"
                    ? "Компания"
                    : "Частное лицо"}
                </span>

              </div>

              {/* Количество объявлений */}
              <div className="flex flex-col gap-1 py-3 border-b border-dashed border-gray-200 sm:flex-row sm:items-center sm:gap-6">

                <span className="w-auto shrink-0 text-sm text-gray-500 sm:w-44">
                  Объявлений на сайте
                </span>

                <span className="text-sm font-medium text-gray-900">
                  {listing.sellerListingsCount ?? 0}
                </span>

              </div>

              {/* Телефон */}
              {listing.user?.phone &&
                listing.showPhone !== false && (
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:gap-6">

                    <span className="w-auto shrink-0 text-sm text-gray-500 sm:w-44">
                      Телефон
                    </span>

                    {!showPhone ? (
                      <button
                        type="button"
                        onClick={handleShowPhone}
                        className="
                          text-sm
                          font-medium
                          text-blue-600
                          hover:text-blue-700
                          text-left
                          transition
                        "
                      >
                        📞 Показать телефон
                      </button>
                    ) : (
                      <a
                        href={`tel:${listing.user.phone}`}
                        className="
                          text-sm
                          font-medium
                          text-gray-900
                          hover:text-blue-600
                          transition
                          break-all
                        "
                      >
                        {listing.user.phone}
                      </a>
                    )}

                  </div>
                )}

            </div>

            {/* Все объявления */}
            <div className="mt-5">

              <Link
                to={`/user/${listing.user?._id}`}
                className="
                  inline-flex
                  items-center
                  justify-center
                  px-5
                  py-2.5
                  rounded-xl
                  border
                  border-gray-300
                  text-sm
                  font-medium
                  text-gray-900
                  hover:bg-gray-50
                  hover:border-gray-400
                  transition
                "
              >
                Все объявления продавца
              </Link>

              {!isOwnListing && (
  <button
    type="button"
    onClick={() => {
      if (!requireAuth()) return;

      setReportMessage("");
      setReportSuccess(false);
      setShowReportModal(true);
    }}
    className="m-4 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600"
  >
    <Flag size={16} />
    Пожаловаться на объявление
  </button>
)}

            </div>

          </div>
        </div>
      </div>

      {showReportModal && (
  <div
    className="fixed inset-0 z-9999 flex items-center justify-center bg-black/50 px-4 py-6"
    onClick={() => {
      if (!reportSubmitting) setShowReportModal(false);
    }}
  >
    <div
      className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        disabled={reportSubmitting}
        onClick={() => setShowReportModal(false)}
        className="absolute right-4 top-4 rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        aria-label="Закрыть"
      >
        ×
      </button>

      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <Flag size={22} />
      </div>

      <h2 className="text-xl font-bold text-gray-900">
        Пожаловаться на объявление
      </h2>

      <p className="mt-2 text-sm leading-5 text-gray-500">
        Выберите причину жалобы. Мы проверим объявление и примем необходимые меры.
      </p>

      {reportSuccess ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="font-semibold text-green-800">
            Жалоба отправлена
          </p>
          <p className="mt-1 text-sm text-green-700">
            Спасибо! Информация передана на проверку.
          </p>

          <button
            type="button"
            onClick={() => setShowReportModal(false)}
            className="mt-4 w-full rounded-xl bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            Готово
          </button>
        </div>
      ) : (
        <form onSubmit={handleReportSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Причина жалобы
            </label>

            <div className="space-y-2">
              {reportReasons.map((reason) => (
                <label
                  key={reason}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                    reportReason === reason
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    value={reason}
                    checked={reportReason === reason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="accent-blue-600"
                  />
                  {reason}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Дополнительная информация
              <span className="ml-1 font-normal text-gray-400">
                (необязательно)
              </span>
            </label>

            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Опишите проблему подробнее..."
              className="w-full resize-none rounded-xl border border-gray-200 p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-1 text-right text-xs text-gray-400">
              {reportDetails.length}/1000
            </div>
          </div>

          {reportMessage && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {reportMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={reportSubmitting}
            className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {reportSubmitting ? "Отправка..." : "Отправить жалобу"}
          </button>
        </form>
      )}
    </div>
  </div>
)}

      {/* ========================================= */}
      {/* МОДАЛЬНОЕ ОКНО АВТОРИЗАЦИИ */}
      {/* ========================================= */}

      {showAuthModal && (
        <div
          className="
            fixed
            inset-0
            z-9999
            flex
            items-center
            justify-center
            bg-black/50
            px-4
          "
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="
              w-full
              max-w-md
              bg-white
              rounded-2xl
              shadow-2xl
              p-6
              relative
            "
            onClick={(e) => e.stopPropagation()}
          >

            {/* Закрыть */}
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="
                absolute
                top-3
                right-4
                text-2xl
                text-gray-400
                hover:text-gray-700
                transition
              "
              aria-label="Закрыть"
            >
              ×
            </button>

            {/* Иконка */}
            <div
              className="
                w-14
                h-14
                mx-auto
                mb-4
                rounded-full
                bg-green-100
                flex
                items-center
                justify-center
                text-2xl
              "
            >
              🔐
            </div>

            {/* Заголовок */}
            <h2 className="text-xl font-bold text-center text-gray-900">
              Требуется регистрация
            </h2>

            {/* Текст */}
            <p className="text-center text-gray-500 mt-3 leading-6">
              Для взаимодействия с продавцом,
              пожалуйста, зарегистрируйтесь или
              войдите в свой аккаунт.
            </p>

            {/* Кнопки */}
            <div className="flex flex-col gap-3 mt-6">

              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  navigate("/register");
                }}
                className="
                  w-full
                  py-3
                  rounded-xl
                  bg-green-600
                  hover:bg-green-700
                  text-white
                  font-semibold
                  transition
                "
              >
                Зарегистрироваться
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  navigate("/login");
                }}
                className="
                  w-full
                  py-3
                  rounded-xl
                  border
                  border-gray-300
                  hover:bg-gray-50
                  text-gray-800
                  font-semibold
                  transition
                "
              >
                Войти
              </button>

              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="
                  w-full
                  py-2
                  text-sm
                  text-gray-500
                  hover:text-gray-700
                  transition
                "
              >
                Продолжить просмотр
              </button>

            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}