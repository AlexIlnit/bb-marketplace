import api from "./axios";

// Получить настройки сайта
export const getSiteSettings = () => {
  return api.get("/settings");
};

// Сохранить настройки сайта
export const updateSiteSettings = (data, token) => {
  return api.put("/settings", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};