
import { create } from "zustand";

const STORAGE_KEY = "cookie-consent";

const defaultSettings = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

const normalizeSettings = (settings = {}) => ({
  necessary: true,
  functional: Boolean(settings.functional),
  analytics: Boolean(settings.analytics),
  marketing: Boolean(settings.marketing),
});

const notifyConsentChange = (settings) => {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent("zeo-cookie-settings-change", {
      detail: settings,
    })
  );
};

export const useCookieStore = create((set) => ({
  accepted: false,

  settings: { ...defaultSettings },

  modalOpen: false,

  openModal: () => set({ modalOpen: true }),

  closeModal: () => set({ modalOpen: false }),

  load: () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        set({
          accepted: false,
          settings: { ...defaultSettings },
        });
        return;
      }

      const settings = normalizeSettings(
        JSON.parse(saved)
      );

      set({
        accepted: true,
        settings,
      });
    } catch (error) {
      console.error("Ошибка загрузки cookies:", error);

      set({
        accepted: false,
        settings: { ...defaultSettings },
      });
    }
  },

  save: (newSettings) => {
    const settings = normalizeSettings(newSettings);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings)
    );

    set({
      accepted: true,
      settings,
      modalOpen: false,
    });

    notifyConsentChange(settings);
  },

  acceptAll: () => {
    const settings = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings)
    );

    set({
      accepted: true,
      settings,
      modalOpen: false,
    });

    notifyConsentChange(settings);
  },

  rejectOptional: () => {
    const settings = { ...defaultSettings };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings)
    );

    set({
      accepted: true,
      settings,
      modalOpen: false,
    });

    notifyConsentChange(settings);
  },
}));
