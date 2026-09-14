import { create } from "zustand";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../api/siteSettingsApi";

export const useSiteSettingsStore = create((set) => ({
  settings: null,
  loading: false,
  saving: false,

  fetchSettings: async () => {
    try {
      set({ loading: true });

      const { data } = await getSiteSettings();

      set({
        settings: data,
        loading: false,
      });

      return data;
    } catch (error) {
      console.error(
        "Ошибка загрузки настроек:",
        error
      );

      set({ loading: false });

      throw error;
    }
  },

  saveSettings: async (data, token) => {
    try {
      set({ saving: true });

      const response = await updateSiteSettings(
        data,
        token
      );

      set({
        settings: response.data,
        saving: false,
      });

      return response.data;
    } catch (error) {
      console.error(
        "Ошибка сохранения настроек:",
        error
      );

      set({ saving: false });

      throw error;
    }
  },
}));
