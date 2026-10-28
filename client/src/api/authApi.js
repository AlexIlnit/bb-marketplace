import api from "./axios";

export const registerUser = (data) =>
  api.post("/auth/register", data);

export const loginUser = (data) =>
  api.post("/auth/login", data);

export const requestPasswordReset = (data) =>
  api.post("/auth/forgot-password", data);

export const resetPassword = (data) =>
  api.post("/auth/reset-password", data);

export const getMe = () =>
  api.get("/auth/me");

export const verifyLoginCode = (data) =>
  api.post("/auth/verify-login-code", data);

export const resendLoginCode = (data) => {
  return api.post(
    "/auth/resend-login-code",
    data
  );
};