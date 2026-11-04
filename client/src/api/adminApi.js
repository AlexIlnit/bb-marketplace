import api from "./axios";

/* USERS */
export const getAdminUsers = () => api.get("/admin/users");
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const toggleUserBlock = (id) => api.patch(`/admin/users/${id}/block`);

/* LISTINGS */
export const getAdminListings = () => api.get("/admin/listings");

export const approveListing = (id) =>
  api.patch(`/admin/listings/${id}/approve`);

export const rejectListing = (id) =>
  api.patch(`/admin/listings/${id}/reject`);

export const deleteListing = (id) =>
  api.delete(`/admin/listings/${id}`);

// CHATS

export const getAdminChats = () => api.get("/admin/chats");
export const getAdminChatMessages = (id) =>
  api.get(`/admin/chats/${id}/messages`);

export const deleteChat = (id) =>
  api.delete(`/admin/chats/${id}`);

export const toggleAdmin = (id) =>
  api.patch(`/admin/users/${id}/admin`);

export const getSupportRatings = async () => {
  const response = await api.get(
    "/admin/support/ratings"
  );

  return response.data;
};

export const clearSupportRatings = (operatorId) =>
  api
    .delete(`/admin/support/ratings/${operatorId}`)
    .then((res) => res.data);

export const toggleSupport = (id) =>
  api.patch(`/admin/users/${id}/support`);

export const toggleModerator = (id) =>
  api.patch(`/admin/users/${id}/moderator`);

// Отправка уведомления пользователю или всем пользователям
export const sendAdminNotification = (data) =>
  api.post("/admin/notifications/send", data);

export const addUserPoints = (userId, data) =>
  api.post(`/admin/users/${userId}/points`, data);