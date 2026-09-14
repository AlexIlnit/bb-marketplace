import axios from "axios";

const API_URL = "http://localhost:5000/api/settings";

// Получить настройки сайта
export const getSiteSettings = () => {
  return axios.get(API_URL);
};

// Сохранить настройки сайта
export const updateSiteSettings = (data, token) => {
  return axios.put(
    API_URL,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};
