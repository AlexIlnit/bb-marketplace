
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
    sticky top-0 z-50 w-full
    border-b border-blue-100/80
    bg-white/95 backdrop-blur-xl
    shadow-[0_4px_20px_rgba(15,35,80,0.07)]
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
  <div className="
    flex h-10 w-auto max-w-32
    shrink-0 items-center justify-center
    transition-all duration-300
    group-hover:scale-[1.03]
  ">
    <img
      src={settings.logo}
      alt={settings?.siteName || "ZEO"}
      className="
        block h-8 w-auto max-w-32
        object-contain
        drop-shadow-sm
        transition-all duration-300
      "
    />
  </div>
) : (
  <div className="
    relative flex h-10 w-10 shrink-0
    items-center justify-center
    overflow-hidden rounded-xl
    bg-linear-to-br from-[#101d3b] via-[#283e83] to-[#3920D7]
    shadow-md shadow-blue-900/20
    transition-all duration-300
    group-hover:scale-105
  ">
    <span className="text-lg font-black tracking-tight text-white">
      {(settings?.siteName || "ZEO")
        .slice(0, 3)
        .toUpperCase()}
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
      text-gray-600
    ">
      Доска
    </span>

    <span className="
      text-[11px] sm:text
      font-semibold
      tracking-wide
      text-gray-600
    ">
      объявлений
    </span>

    <span className="
      text-[11px] sm:text
      font-bold
      tracking-wide
      text-[#3920D7]
    ">
      Беларуси
    </span>
  </div>
</Link>





            <div className="hidden lg:flex w-full max-w-md min-w-0">
  <SearchBox />
</div>
<button
onClick={() => setCityModal(true)}
aria-label="Выбрать город"
title="Выбрать город"
className="
  group flex h-11 min-w-0 items-center gap-2
  rounded-xl border border-blue-100
  bg-linear-to-r from-blue-50 to-indigo-50/70
  px-3 text-blue-800
  transition-all duration-200
  hover:border-blue-300 hover:bg-blue-100/80
  hover:shadow-md hover:shadow-blue-900/5
  focus:outline-none focus:ring-2 focus:ring-blue-500/30
  sm:gap-3 sm:px-4
"
>
<MapPin
size={20}
aria-hidden="true"
className="
text-blue-600
group-hover:scale-110
transition
"
/>

<div className="flex flex-col items-start leading-none">

{/* <span className="text-[11px] text-gray-400">
Местоположение
</span> */}

<span className="max-w-24 truncate text-sm font-bold sm:max-w-40">
{city || (region ? region : "Вся Беларусь")}
</span>

</div>

</button>
          </div>

          {/* RIGHT */}
          <div className="hidden lg:flex items-center gap-5">

           <Link
  to="/favorites"
  aria-label="Избранное"
  title="Избранное"
  className="
    group
    relative
    flex
    items-center
    justify-center
    w-11
    h-11
    rounded-2xl
    hover:bg-blue-50
    transition-all
    duration-300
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
    group
    relative
    flex
    items-center
    justify-center
    w-11
    h-11
    rounded-2xl
    hover:bg-blue-50
    transition-all
    duration-300
  "
>
  <MessageCircle
    size={22}
    aria-hidden="true"
    className="
      text-gray-400
      transition-all
      duration-300
      ease-[cubic-bezier(.34,1.56,.64,1)]
      group-hover:scale-125
      group-hover:text-gray-600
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
              <div className="
relative
flex
items-center
justify-center
w-11
h-11
rounded-2xl
hover:bg-blue-50
transition
" ref={dropdownRef}>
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
    group
    flex
    items-center
    justify-center
    w-11
    h-11
    rounded-2xl
    hover:bg-blue-50
    transition-all
    duration-300
    relative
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
                    <div className="p-3 border-b font-semibold">
                      Уведомления
                    </div>

                    <div className="max-h-80 overflow-y-auto">
                      {(notifications || []).length === 0 ? (
  <p className="p-4 text-gray-500 text-sm">
    Нет уведомлений
  </p>
) : (
  (notifications || []).map((n) => (
                         <div
  key={n._id}
  onClick={async () => {
  try {
    await markAsRead(n._id);
  } catch (error) {
    console.error("Ошибка прочтения уведомления:", error);
  }

  setOpenNotif(false);

  if (n.link) {
    navigate(n.link);
  }
}}
  className={`
    p-3
    border-b
    cursor-pointer
    transition-all
    duration-300
    hover:bg-blue-50
    ${
      n.isRead
        ? "opacity-60 bg-gray-100"
        : "bg-white font-medium"
    }
  `}
>
  <p className="text-sm">
    {n.message}
  </p>

  <span className="text-xs text-gray-600">
    {new Date(n.createdAt).toLocaleString()}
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
              <Link to="/login">
                <div className="flex items-center gap-2 cursor-pointer">
                  <User />
                  <span>Войти</span>
                </div>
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
      bg-linear-to-r from-blue-700 to-blue-600
      px-4 text-white font-bold
      shadow-lg shadow-blue-700/20
      transition-all duration-200
      hover:-translate-y-0.5
      hover:from-blue-800 hover:to-blue-700
      hover:shadow-xl hover:shadow-blue-700/25
      focus:outline-none focus:ring-2
      focus:ring-blue-500 focus:ring-offset-2
    "
  >
    <span className="text-2xl font-bold transition group-hover:rotate-90">
      +
    </span>

    <span className="hidden xl:block ml-3 whitespace-nowrap text-sm font-semibold">
      Подать объявление
    </span>
  </Link>
)}
          </div>



          {/* MOBILE */}
          <button
            onClick={() => setMobileOpen(true)}
            className="
  lg:hidden
  shrink-0
  w-10
  h-10
  flex
  items-center
  justify-center
"
          >
            <Menu />
          </button>
        </div>
        </header>
        <div className="lg:hidden bg-white border-b px-3 py-3">

    <div className="w-full rounded-2xl border border-slate-200 bg-white transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10">
  <SearchBox />
</div>

</div>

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
        aria-label="Открыть меню"
        user={user}
      />
    </>
  );
}