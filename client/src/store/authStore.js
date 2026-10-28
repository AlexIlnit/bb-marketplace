import { create } from "zustand";

const getStoredUser = () => {
  try {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const useAuthStore = create((set) => ({
  user: getStoredUser(),
  token: localStorage.getItem("token") || null,

  setUser: (user, token) => {
    if (!user) return;

    const normalizedUser = {
      ...user,
      _id: user._id || user.id,
    };

    const currentToken = token || localStorage.getItem("token");

    localStorage.setItem("user", JSON.stringify(normalizedUser));

    if (currentToken) {
      localStorage.setItem("token", currentToken);
    }

    set({
      user: normalizedUser,
      token: currentToken || null,
    });
  },

  logout: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    set({
      user: null,
      token: null,
    });
  },
}));