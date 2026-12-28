
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Plus,
  UserRound,
  Home,
  LayoutGrid,
} from "lucide-react";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";

const navigation = [
  { label: "Главная", path: "/", icon: Home },
  { label: "Категории", path: "/categories", icon: LayoutGrid },
  { label: "Избранное", path: "/favorites", icon: Heart },
  { label: "Сообщения", path: "/messages", icon: MessageCircle },
  { label: "Профиль", path: "/profile", icon: UserRound },
];

export default function BottomHeader() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const settings = useSiteSettingsStore((state) => state.settings);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY;

      if (currentScrollY < 80) {
        setVisible(false);
      } else if (difference < -6) {
        setVisible(true);
      } else if (difference > 6) {
        setVisible(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={`
        fixed bottom-5 left-1/2 z-100
        w-[calc(100%-24px)] max-w-275
        -translate-x-1/2
        transition-all duration-300 ease-out
        ${
          visible
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-[150%] opacity-0 pointer-events-none"
        }
      `}
    >
      <div className="
        flex items-center justify-between gap-3
        rounded-2xl border border-white/10
        bg-[#11133F]/95 backdrop-blur-xl
        px-4 py-3 sm:px-6
        shadow-[0_12px_45px_rgba(17,19,63,0.3)]
      ">
        {/* LOGO */}
    <Link
      to="/"
      className="flex h-12 w-35.25 shrink-0 items-center justify-start"
    >
      {settings?.logo ? (
        <img
          src={settings.logo}
          alt="ZEO"
          width={250}
          height={150}
          className="block h-12 w-full object-contain"
          decoding="async"
        />
      ) : (
        <span className="text-2xl font-extrabold tracking-tight text-white">
          ZEO<span className="text-[#00C98B]">.</span>
        </span>
      )}
    </Link>

        {/* NAVIGATION */}
        <nav className="flex items-center justify-center gap-1 sm:gap-3">
          {navigation.map(({ label, path, icon: Icon }) => {
            const active =
              path === "/"
                ? location.pathname === "/"
                : location.pathname === path ||
                  location.pathname.startsWith(path + "/");

            return (
              <Link
                key={path}
                to={path}
                title={label}
                className={`
                  group flex flex-col items-center justify-center
                  gap-1 rounded-xl px-2 py-2 sm:px-4
                  transition-all duration-200
                  ${
                    active
                      ? "bg-white/10 text-[#00C98B]"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                <Icon size={20} strokeWidth={2} />
                <span className="hidden text-[10px] font-medium sm:block">
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* CREATE LISTING */}
        <Link
          to="/create-listing"
          className="
            flex shrink-0 items-center gap-2
            rounded-xl bg-[#00C98B]
            px-3 py-3 sm:px-5
            text-sm font-bold text-[#11133F]
            transition-all duration-200
            hover:bg-[#00dfa0] hover:shadow-lg
            hover:shadow-[#00C98B]/20
          "
        >
          <Plus size={19} strokeWidth={2.5} />
          <span className="hidden sm:inline">Подать объявление</span>
        </Link>
      </div>
    </header>
  );
}
