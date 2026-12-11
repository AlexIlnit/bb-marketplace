
import { useEffect, useRef, useState } from "react";

export default function useHeaderScroll() {
  const [showHeader, setShowHeader] = useState(true);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      if (ticking.current) return;

      ticking.current = true;

      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const difference = currentScrollY - lastScrollY.current;

        // В самом верху шапка всегда видна
        if (currentScrollY <= 10) {
          setShowHeader(true);
        }
        // Прокрутка вверх — показать шапку
        else if (difference < -3) {
          setShowHeader(true);
        }
        // Прокрутка вниз — скрыть шапку
        else if (difference > 5) {
          setShowHeader(false);
        }

        lastScrollY.current = currentScrollY;
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return showHeader;
}
