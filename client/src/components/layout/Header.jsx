
import {
  Heart,
  User,
  Menu,
  Search,
  MessageCircle,
  X,
  MapPin,
  Bell,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

import { useListingStore } from "../../store/listingStore";
import { useAuthStore } from "../../store/authStore";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";

import { regions } from "../../data/regions";
import { getListingsCount } from "../../api/listingApi";

import MobileMenu from "./MobileMenu";
import SearchBox from "../search/SearchBox";

import useHeaderScroll from "./hooks/useHeaderScroll";
import useUnreadMessages from "./hooks/useUnreadMessages";
import useHeaderNotifications from "./hooks/useHeaderNotifications";

import CitySelectorModal from "./CitySelectorModal";

export default function Header() {
  const { settings } = useSiteSettingsStore();

  const navigate = useNavigate();

  // Авторизация
  const user = useAuthStore((state) => state.user);

  // Мобильное меню
  const [mobileOpen, setMobileOpen] = useState(false);

  // Прокрутка шапки
  const showHeader = useHeaderScroll();

  // Непрочитанные сообщения
  const unreadMessagesCount = useUnreadMessages(user);

  // Уведомления
  const {
    notifications,
    unreadCount,
    openNotif,
    setOpenNotif,
    fetchNotifications,
    markAsRead,
  } = useHeaderNotifications(user?._id);

  const dropdownRef = useRef(null);

  // Выбор города
  const [cityModal, setCityModal] = useState(false);
  const [citySearch, setCitySearch] = useState("");

  const city = useListingStore((state) => state.city);
  const setCity = useListingStore((state) => state.setCity);

  const region = useListingStore((state) => state.region);
  const setRegion = useListingStore((state) => state.setRegion);

  const [selectedRegion, setSelectedRegion] = useState(
    localStorage.getItem("region") || "Все города"
  );

  const [selectedCity, setSelectedCity] = useState(
    localStorage.getItem("city") || "Вся Беларусь"
  );

  // Список городов
  const allCities = [...new Set(Object.values(regions).flat())];

  const citiesToShow =
    selectedRegion === "Все города"
      ? allCities
      : regions[selectedRegion] || [];

  const filteredCities = citiesToShow.filter((cityName) =>
    cityName.toLowerCase().includes(citySearch.toLowerCase())
  );

  // Подпись выбранного региона и города
  const selectionLabel =
    selectedRegion !== "Все города"
      ? selectedCity
        ? `${selectedRegion} · ${selectedCity}`
        : selectedRegion
      : selectedCity || "Вся Беларусь";

  // Закрытие уведомлений при клике вне списка
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpenNotif(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, [setOpenNotif]);

  // При открытии окна выбора города
  useEffect(() => {
    if (!cityModal) return;

    setSelectedRegion(region || "Все города");
    setSelectedCity(city || "Вся Беларусь");
    setCitySearch("");
  }, [cityModal, city, region]);

  // Количество объявлений для выбранного города
  const [adsCount, setAdsCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadCount = async () => {
      try {
        const params = {
          city:
            selectedCity === "Вся Беларусь"
              ? ""
              : selectedCity,

          region:
            selectedRegion === "Все города"
              ? ""
              : selectedRegion,
        };

        const { data } = await getListingsCount(params);

        if (!cancelled) {
          setAdsCount(Number(data?.total) || 0);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Ошибка получения количества объявлений:",
            error
          );

          setAdsCount(0);
        }
      }
    };

    loadCount();

    return () => {
      cancelled = true;
    };
  }, [selectedCity, selectedRegion]);

  // Применение выбранного города
  const applyCity = () => {
    const finalCity =
      selectedCity === "Вся Беларусь"
        ? ""
        : selectedCity;

    const finalRegion =
      selectedRegion === "Все города"
        ? ""
        : selectedRegion;

    setCity(finalCity);
    setRegion(finalRegion);

    localStorage.setItem("city", finalCity);
    localStorage.setItem("region", finalRegion);

    setCityModal(false);
    navigate("/");
  };

  return (
    <>
      <header
  className={`
    fixed top-0 left-0 right-0 z-9997 w-full
    border-b border-white/10
    bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8]
    shadow-[0_4px_20px_rgba(15,35,80,0.25)]
    transition-transform duration-300 ease-out
    ${
      showHeader
        ? "translate-y-0"
        : "-translate-y-full"
    }
  `}
>

<div
  className="
    relative
    z-10
    w-full
    max-w-7xl
    mx-auto
    px-3
    h-16
    flex
    items-center
    justify-between
    min-w-0
    overflow-visible
  "
>

          {/* LEFT */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
          


<Link
  to="/"
  aria-label={`Главная страница ${settings?.siteName || "ZEO"}`}
  title={settings?.siteName || "ZEO"}
  className="group flex shrink-0 items-center gap-3"
>
  
{/* ЛОГОТИП СЛЕВА */}
{settings?.logo ? (
  <div
    className="
      flex h-14 w-20 shrink-0
      items-center justify-start
      transition-all duration-300
      group-hover:scale-[1.03]
    "
  >
    <img
      src={settings.logo}
      alt={settings?.siteName || "ZEO"}
      width={358}
      height={202}
      className="
        block h-11 w-auto max-w-20
        object-contain
        drop-shadow-sm
      "
      decoding="async"
    />
  </div>
) : (
  <div
    className="
      relative flex h-12 w-12 shrink-0
      items-center justify-center
      overflow-hidden rounded-xl
      bg-linear-to-br from-[#101d3b] via-[#283e83] to-[#3920D7]
      shadow-md shadow-blue-900/20
      transition-all duration-300
      group-hover:scale-105
    "
  >
    <span className="text-xl font-black tracking-tight text-white">
      {(settings?.siteName || "ZEO").slice(0, 3).toUpperCase()}
    </span>
  </div>
)}

  {/* ТЕКСТ СПРАВА */}
  <div className="
    flex flex-col justify-center
    border-l border-gray-200
    pl-3
    leading-tight
  ">
    <span className="
      text-[11px] sm:text
      font-semibold
      tracking-wide
      text-white
    ">
      Доска
    </span>

    <span className="
      text-[11px] sm:text
      font-semibold
      tracking-wide
      text-white
    ">
      объявлений
    </span>

    <span className="
      text-[11px] sm:text
      font-bold
      tracking-wide
      text-white
    ">
      Беларуси
    </span>
  </div>
</Link>





            <div className="hidden min-[750px]:flex w-full max-w-[320px] min-w-0">
  <SearchBox />
</div>
<button
  type="button"
  onClick={() => setCityModal(true)}
  aria-label="Выбрать город"
  title="Выбрать город"
  className="
    group flex h-10 min-w-0 shrink-0 items-center gap-2
    rounded-xl
    border border-white/20
    bg-white/10
    px-3
    text-white
    transition-all duration-200
    hover:bg-white/20
    hover:border-white/30
    focus:outline-none focus:ring-2 focus:ring-white/30
  "
>
  <MapPin
    size={17}
    className="shrink-0 text-blue-100"
  />

  <span className="
    max-w-24 sm:max-w-36
    truncate text-[13px]
    font-semibold text-white
  ">
    {city || region || "Вся Беларусь"}
  </span>
</button>



          </div>

          {/* RIGHT */}
          <div className="hidden lg:flex items-center gap-2">

           <Link
  to="/favorites"
  aria-label="Избранное"
  title="Избранное"
  className="
  group relative
  flex h-10 w-10
  items-center justify-center
  rounded-xl
  border border-white/10
  bg-white/10
  text-white
  transition-all duration-200
  hover:bg-white/20
  hover:border-white/25
  hover:-translate-y-0.5
"
>
  <Heart
    size={22}
    aria-hidden="true"
    className="
      text-red-500
      transition-all
      duration-300
      ease-[cubic-bezier(.34,1.56,.64,1)]
      group-hover:scale-125
      group-hover:fill-red-500
      group-hover:text-red-600
      group-hover:-translate-y-0.5
    "
  />

  {/* лёгкое свечение */}
  <span
    className="
      absolute
      inset-0
      rounded-2xl
      bg-blue-400/10
      scale-0
      opacity-0
      transition-all
      duration-300
      group-hover:scale-100
      group-hover:opacity-100
      -z-10
    "
  />
</Link>

<Link
  to="/messages"
  aria-label="Сообщения"
  title="Сообщения"
  className="
  group relative
  flex h-10 w-10
  items-center justify-center
  rounded-xl
  border border-white/10
  bg-white/10
  text-white
  transition-all duration-200
  hover:bg-white/20
  hover:border-white/25
  hover:-translate-y-0.5
"
>
  <MessageCircle
    size={22}
    aria-hidden="true"
    className="
      text-white
      transition-all
      duration-300
      ease-[cubic-bezier(.34,1.56,.64,1)]
      group-hover:scale-125
      group-hover:text-white
      group-hover:-translate-y-1
    "
  />

  {/* НЕПРОЧИТАННЫЕ СООБЩЕНИЯ */}
  {unreadMessagesCount > 0 && (
    <span
      className="
        absolute
        -top-1
        -right-1
        min-w-5
        h-5
        px-1
        rounded-full
        bg-red-500
        border-2
        border-white
        text-white
        text-[10px]
        font-bold
        flex
        items-center
        justify-center
        leading-none
        z-10
        
      "
    >
      {unreadMessagesCount > 99
        ? "99+"
        : unreadMessagesCount}
    </span>
  )}

  <span
    className="
      absolute
      inset-0
      rounded-2xl
      bg-blue-400/10
      scale-0
      opacity-0
      transition-all
      duration-300
      group-hover:scale-100
      group-hover:opacity-100
      -z-10
      
    "
  />
</Link>

            {/* 🔔 NOTIFICATIONS */}
            {user && (
              <div
  ref={dropdownRef}
  className="relative flex h-10 w-10 shrink-0 items-center justify-center "
>
                <button
  onClick={async () => {
  const willOpen = !openNotif;
  setOpenNotif(willOpen);

  if (willOpen) {
    await fetchNotifications();
  }
}}
  aria-label="Уведомления"
  aria-expanded={openNotif}
  aria-haspopup="menu"
  className="
  group relative
  flex h-10 w-10
  items-center justify-center
  rounded-xl
  border border-white/10
  bg-white/10
  text-white
  transition-all duration-200
  hover:bg-white/20
  hover:border-white/25
  hover:-translate-y-0.5
  focus:outline-none
  focus-visible:ring-2
  focus-visible:ring-white/40
"
>
  <Bell
    size={22}
    aria-hidden="true"
    className="
      text-yellow-400
      transition-all
      duration-300
      ease-[cubic-bezier(.34,1.56,.64,1)]
      group-hover:scale-125
      group-hover:text-yellow-400
      group-hover:-translate-y-1
      group-hover:rotate-6
    "
  />

  {/* Количество уведомлений */}
  {unreadCount > 0 && (
    <span
      className="
        absolute
        -top-1
        -right-1
        min-w-5
        h-5
        px-1
        rounded-full
        bg-red-500
        border-2
        border-white
        text-white
        text-[10px]
        font-bold
        flex
        items-center
        justify-center
        animate-pulse
      "
    >
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  )}

  {/* Мягкое свечение */}
  <span
    className="
      absolute
      inset-0
      rounded-2xl
      bg-blue-400/10
      scale-0
      opacity-0
      transition-all
      duration-300
      group-hover:scale-100
      group-hover:opacity-100
      -z-10
    "
  />
</button>

                {/* DROPDOWN */}
                {openNotif && (
                  <div className="fixed
      top-20
      right-6
      w-80
      bg-white
      rounded-2xl
      shadow-2xl
      border
      z-9999
      overflow-hidden">
                    <div className="p-3 border-b font-semibold text-gray-500">
  Уведомления
</div>

<div className="max-h-80 overflow-y-auto">
  {(notifications || []).length === 0 ? (
    <p className="p-4 text-gray-500 text-sm">
      Нет уведомлений
    </p>
  ) : (
    notifications.map((n) => (
      <div
        key={n._id}
        onClick={async () => {
          try {
            await markAsRead(n._id);
          } catch (error) {
            console.error("Ошибка прочтения уведомления:", error);
          }

          setOpenNotif(false);

          if (n.link) navigate(n.link);
        }}
        className={`
  border-b border-gray-100
  p-3
  cursor-pointer
  transition-colors duration-150
  hover:bg-blue-100/70
  ${n.isRead ? "bg-white" : "bg-blue-50/60"}
`}
      >
        <p className={`
          text-sm leading-relaxed
          ${n.isRead
            ? "font-normal text-gray-700"
            : "font-semibold text-gray-900"
          }
        `}>
          {n.message}
        </p>

        <span className="mt-1 block text-xs text-gray-500">
          {new Date(n.createdAt).toLocaleString("ru-RU")}
        </span>
      </div>
    ))
  )}
</div>
                  </div>
                )}
              </div>
            )}

            {/* AUTH */}
            {!user ? (
              <Link
  to="/login"
  className="
    flex h-10 items-center gap-2
    rounded-xl
    border border-white/20
    bg-white/10
    px-3
    text-sm font-semibold text-white
    transition hover:bg-white/20
  "
>
  <User size={19} />
  <span>Войти</span>
</Link>
            ) : (
              <div className="flex items-center gap-4">

                <Link
  to={user?.role === "admin" ? "/admin" : "/profile"}
  className="hover:opacity-90 transition"
>
  <img
    src={
      user?.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user?.name || "User"
      )}&background=2563eb&color=fff&size=128`
    }
    alt={`Аватар пользователя ${user?.name}`}
    loading="lazy"
    className="
w-11
h-11
rounded-2xl
object-cover
border-2
border-white
shadow
hover:scale-105
transition
"
  />
</Link>

                
              </div>
            )}

            {/* BUTTON */}
           {user && (
  <Link
    to="/create-listing"
    className="
      group flex h-11 items-center justify-center gap-2
      rounded-xl
      border border-white
      bg-white
      px-4
      font-bold text-[#101d3b]
      shadow-lg
      transition-all duration-200
      hover:-translate-y-0.5
      hover:bg-blue-50
      hover:shadow-xl
    "
  >
    <span className="text-2xl font-bold transition group-hover:rotate-90">
      +
    </span>

    <span className="hidden xl:block whitespace-nowrap text-sm">
      Подать объявление
    </span>
  </Link>
)}
          </div>
          
{/* MOBILE */}
<button
  type="button"
  onClick={() => setMobileOpen(true)}
  aria-label={
    unreadCount > 0
      ? `Открыть меню. Непрочитанных уведомлений: ${unreadCount}`
      : "Открыть меню"
  }
  className="
    relative lg:hidden shrink-0
    flex h-10 w-10
    items-center justify-center
    rounded-xl
    border border-white/20
    bg-white/10
    text-white
    transition hover:bg-white/20
  "
>
  <Menu size={23} />

  {/* Индикатор непрочитанных уведомлений */}
  {unreadCount > 0 && (
    <span
      className="
        absolute -top-1.5 -right-1.5
        flex h-5 min-w-5 items-center justify-center
        rounded-full border-2 border-white
        bg-red-500 px-1
        text-[10px] font-bold leading-none text-white
        shadow-md animate-pulse
      "
    >
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  )}
</button>

        </div>

{/* Мобильный поиск */}
  <div className="min-[750px]:hidden bg-white border-b px-3 py-3">
    <div className="w-full rounded-2xl border border-slate-200 bg-white transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10">
      <SearchBox />
    </div>
  </div>


        </header>
        

<CitySelectorModal
  open={cityModal}
  onClose={() => setCityModal(false)}
  selectedRegion={selectedRegion}
  setSelectedRegion={setSelectedRegion}
  selectedCity={selectedCity}
  setSelectedCity={setSelectedCity}
  citySearch={citySearch}
  setCitySearch={setCitySearch}
  filteredCities={filteredCities}
  regions={regions}
  selectionLabel={selectionLabel}
  adsCount={adsCount}
  onApply={applyCity}
/>
     

      <MobileMenu
  open={mobileOpen}
  onClose={() => setMobileOpen(false)}
  user={user}
  notifications={notifications}
  unreadCount={unreadCount}
  fetchNotifications={fetchNotifications}
  markAsRead={markAsRead}
/>
    </>
  );
}
