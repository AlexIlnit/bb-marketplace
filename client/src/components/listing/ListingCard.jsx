
import { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ChevronLeft, ChevronRight, MapPin, Building2 } from "lucide-react";

import { useFavoriteStore } from "../../store/favoriteStore";
import { useAuthStore } from "../../store/authStore";

import NoImage from "../ui/NoImage";
import AuthRequiredModal from "../ui/AuthRequiredModal";

function ListingCardContent({ listing, priority = false }) {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const toggleFavorite = useFavoriteStore((state) => state.toggleFavorite);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);

  const images = Array.isArray(listing.images) ? listing.images : [];
  const imageCount = images.length;
  const activeImage = images[currentImage] || "";

  const isFavorite = useFavoriteStore((state) =>
    state.favorites.some(
      (fav) => fav.listing?._id === listing._id
    )
  );

  const isTop =
    listing.isTop === true &&
    listing.topUntil &&
    new Date(listing.topUntil) > new Date();

  const price = Number(listing.price);
  const isFree = price === 0;

  const isCompany = listing.sellerType === "company";

  const formatImage = (url, width) => {
    if (!url) return "";
    return url.replace(
      "/upload/",
      `/upload/f_auto,q_auto:eco,w_${width}/`
    );
  };

const handleOpen = () => {
  if (!listing.slug) {
    console.error("У объявления отсутствует slug:", listing._id);
    return;
  }

  navigate(`/listing/${encodeURIComponent(listing.slug)}`);
};

  const handleFavorite = (event) => {
    event.stopPropagation();

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    toggleFavorite(listing._id);
  };

  const changeImage = (event, direction) => {
    event.stopPropagation();

    setCurrentImage((previous) => {
      if (direction === "next") {
        return (previous + 1) % imageCount;
      }

      return (previous - 1 + imageCount) % imageCount;
    });
  };

  const location = [listing.city, listing.region]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .map((value) =>
      value === listing.region
        ? value.replace("область", "обл.")
        : value
    )
    .join(", ");

  const createdAt = listing.createdAt
    ? new Date(listing.createdAt)
    : null;

  const formattedDate =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "short",
        })
      : "";

  return (
    <>
      <article
        onClick={handleOpen}
        onKeyDown={(event) => {
          if (event.key === "Enter") handleOpen();
        }}
        role="link"
        tabIndex={0}
        aria-label={`Открыть объявление: ${listing.title}`}
        className="
          group relative flex h-full min-w-0 cursor-pointer flex-row
          overflow-hidden rounded-2xl border border-gray-200/80 bg-white
          shadow-sm transition duration-200
          hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-lg
          sm:flex-col
        "
      >
        {/* Фотография */}
        <div
          className="
            relative aspect-square w-32 shrink-0 overflow-hidden bg-gray-100
            sm:aspect-4/3 sm:w-full
          "
        >
          {activeImage ? (
            <img
              src={formatImage(activeImage, 350)}
              srcSet={
                activeImage.includes("/upload/")
                  ? `
                    ${formatImage(activeImage, 180)} 180w,
                    ${formatImage(activeImage, 250)} 250w,
                    ${formatImage(activeImage, 350)} 350w
                  `
                  : undefined
              }
              sizes="
                (max-width: 639px) 128px,
                (max-width: 767px) 50vw,
                (max-width: 1279px) 33vw,
                25vw
              "
              alt={listing.title || "Фото объявления"}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              className="
                absolute inset-0 h-full w-full object-cover
                transition-transform duration-500
                group-hover:scale-[1.04]
              "
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <NoImage />
            </div>
          )}

          {/* Метки объявления */}
{/* Метка ТОП — сверху слева */}
<div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
  {isTop && (
    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[10px] font-bold tracking-wide text-amber-950 shadow-md sm:text-[11px]">
      ★ ТОП
    </span>
  )}
</div>

{/* Метка Компания — снизу слева */}
{isCompany && (
  <span className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 px-2.5 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md sm:bottom-3 sm:left-3 sm:text-[11px]">
    <Building2 size={13} strokeWidth={2.3} />
    Компания
  </span>
)}

          {/* Кнопка избранного */}
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={
              isFavorite
                ? "Убрать из избранного"
                : "Добавить в избранное"
            }
            aria-pressed={isFavorite}
            className="
              absolute right-2 top-2 z-20 flex h-9 w-9 items-center
              justify-center rounded-full bg-white/95 text-gray-700
              shadow-sm backdrop-blur transition
              hover:scale-105 hover:bg-white
              sm:right-3 sm:top-3 sm:h-10 sm:w-10
            "
          >
            <Heart
              size={19}
              strokeWidth={2}
              fill={isFavorite ? "#ef4444" : "none"}
              color={isFavorite ? "#ef4444" : "currentColor"}
            />
          </button>

          {/* Переключение фотографий */}
          {imageCount > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => changeImage(event, "prev")}
                aria-label="Предыдущее фото"
                className="
                  absolute left-2 top-1/2 z-10 hidden h-8 w-8
                  -translate-y-1/2 items-center justify-center rounded-full
                  bg-black/45 text-white transition hover:bg-black/70
                  sm:flex
                "
              >
                <ChevronLeft size={19} />
              </button>

              <button
                type="button"
                onClick={(event) => changeImage(event, "next")}
                aria-label="Следующее фото"
                className="
                  absolute right-2 top-1/2 z-10 hidden h-8 w-8
                  -translate-y-1/2 items-center justify-center rounded-full
                  bg-black/45 text-white transition hover:bg-black/70
                  sm:flex
                "
              >
                <ChevronRight size={19} />
              </button>

              <div className="absolute bottom-2 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-1 rounded-full bg-black/30 px-2 py-1 sm:flex">
                {images.slice(0, 7).map((_, index) => (
                  <span
                    key={index}
                    className={`h-1.5 rounded-full transition-all ${
                      currentImage === index
                        ? "w-4 bg-white"
                        : "w-1.5 bg-white/65"
                    }`}
                  />
                ))}
              </div>

              <div className="absolute bottom-2 right-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white sm:hidden">
                {currentImage + 1}/{imageCount}
              </div>
            </>
          )}
        </div>

        {/* Информация об объявлении */}
        <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-3.5">
          <div
            className={`mb-1.5 text-base font-bold leading-tight tracking-tight sm:text-lg ${
              isFree ? "text-emerald-700" : "text-gray-950"
            }`}
          >
            {isFree
              ? "Бесплатно"
              : Number.isFinite(price)
                ? `${price.toLocaleString("ru-RU")} BYN`
                : "Цена не указана"}
          </div>

          <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-gray-800 transition-colors group-hover:text-blue-700 sm:text-[15px]">
            {listing.title || "Без названия"}
          </h3>

          <div className="mt-auto pt-3">
            {location && (
              <div className="flex min-w-0 items-center gap-1 text-xs text-gray-500">
                <MapPin size={13} className="shrink-0" />
                <span className="truncate">{location}</span>
              </div>
            )}

            {formattedDate && (
              <div className="mt-1.5 text-[11px] text-gray-600">
                {formattedDate}
              </div>
            )}
          </div>
        </div>
      </article>

      {showAuthModal && (
        <AuthRequiredModal
          onClose={() => setShowAuthModal(false)}
          onLogin={() => {
            setShowAuthModal(false);
            navigate("/login");
          }}
          onRegister={() => {
            setShowAuthModal(false);
            navigate("/register");
          }}
        />
      )}
    </>
  );
}

function ListingCard({ listing, priority = false }) {
  if (!listing) return null;

  return (
    <ListingCardContent
      key={listing._id}
      listing={listing}
      priority={priority}
    />
  );
}

export default memo(ListingCard);
