import axios from "axios";

const API_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "/api/messages"
    : "https://api.alexbox.pro/api/messages";

export const getUnreadMessagesCount = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return 0;
  }

  const response = await axios.get(
    `${API_URL}/unread-count`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data?.count || 0;
};