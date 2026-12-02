
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  UsersRound,
  ShieldCheck,
  Radar,
  Sparkles,
  TrendingDown,
} from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Клуб",
    path: "/club",
    Icon: UsersRound,
    color: "text-cyan-300",
  },
  {
    label: "Доверие",
    path: "/trust",
    Icon: ShieldCheck,
    color: "text-emerald-300",
  },
  {
    label: "Радар",
    path: "/radar",
    Icon: Radar,
    color: "text-sky-300",
  },
  {
    label: "Находка",
    path: "/find",
    Icon: Sparkles,
    color: "text-amber-300",
  },
  {
    label: "Ценопад",
    path: "/price-drop",
    Icon: TrendingDown,
    color: "text-rose-300",
  },
];

export default function BottomNavigation() {
  const [visible, setVisible] = useState(false);

  const lastScrollY = useRef(0);
  const location = useLocation();

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    setVisible(false);

    const handleScroll = () => {
      const currentY = window.scrollY;
      const difference = currentY - lastScrollY.current;

      // Вверху страницы скрываем панель
      if (currentY < 120) {
        setVisible(false);
        lastScrollY.current = currentY;
        return;
      }

      // Игнорируем мелкие движения
      if (Math.abs(difference) < 7) return;

      // Вниз — скрываем, вверх — показываем
      setVisible(difference < 0);

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [location.pathname]);

  return (
    <nav
      aria-label="Основная навигация ZEO"
      className={`
        fixed left-1/2 z-100
        w-[calc(100%-20px)] max-w-140
        -translate-x-1/2
        transition-all duration-300 ease-out
        ${
          visible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-28 opacity-0"
        }
      `}
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
      }}
    >
      {/* ОСНОВНАЯ ПАНЕЛЬ */}
      <div
        className="
          relative overflow-hidden
          rounded-[22px]
          border border-white/20
          bg-linear-to-br
          from-[#101d3b]
          via-[#142e61]
          to-[#1764d8]
          p-1.5
          shadow-[0_10px_35px_rgba(15,35,80,0.35)]
          backdrop-blur-2xl
        "
      >
        {/* Мягкое верхнее свечение */}
        <div
          className="
            pointer-events-none absolute
            inset-x-8 top-0 h-px
            bg-linear-to-r
            from-transparent
            via-white/50
            to-transparent
          "
        />

        <div className="relative flex items-center justify-around gap-1">
          {NAV_ITEMS.map(({ label, path, Icon, color }) => (
            <NavLink
              key={path}
              to={path}
              aria-label={label}
              className={({ isActive }) => `
                group relative flex min-w-0 flex-1
                flex-col items-center justify-center
                gap-1
                rounded-[17px]
                px-1 py-2
                transition-all duration-200
                ${
                  isActive
                    ? "border border-white/20 bg-white/15 text-white shadow-inner shadow-white/10"
                    : "border border-transparent text-blue-100/75 hover:bg-white/10 hover:text-white"
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {/* Свечение активного элемента */}
                  {isActive && (
                    <span
                      className="
                        pointer-events-none absolute
                        inset-0 rounded-[17px]
                        bg-blue-300/10
                        blur-md
                      "
                    />
                  )}

                  <Icon
  size={21}
  strokeWidth={isActive ? 2.5 : 2}
  className={`
    relative z-10
    ${color}
    transition-all duration-300
    ${
      isActive
        ? "-translate-y-0.5 scale-110"
        : "opacity-80 group-hover:-translate-y-0.5 group-hover:opacity-100"
    }
  `}
/>

                  <span
                    className={`
                      relative z-10
                      truncate text-[10px]
                      font-semibold tracking-wide
                      transition-colors duration-200
                      sm:text-xs
                      ${
                        isActive
                          ? "text-white"
                          : "text-blue-100/75 group-hover:text-white"
                      }
                    `}
                  >
                    {label}
                  </span>

                  {/* Индикатор активного раздела */}
                  <span
                    className={`
                      absolute bottom-1
                      h-1 w-1 rounded-full
                      bg-cyan-300
                      shadow-[0_0_8px_rgba(103,232,249,0.9)]
                      transition-all duration-300
                      ${
                        isActive
                          ? "scale-100 opacity-100"
                          : "scale-0 opacity-0"
                      }
                    `}
                  />
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
