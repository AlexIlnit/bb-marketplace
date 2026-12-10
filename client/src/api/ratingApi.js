
import api from "./axios";

export const createRating = (data) =>
  api.post("/ratings", data);

export const getSellerRatings = (sellerId) =>
  api.get(`/ratings/${sellerId}`);

export const getPublicRatings = (page = 1, limit = 10) =>
  api.get("/ratings/public", {
    params: { page, limit },
  });

export const getRatingStats = () =>
  api.get("/ratings/stats");

export const replyToRating = (ratingId, text) =>
  api.patch(`/ratings/${ratingId}/reply`, { text });

export const deleteRating = (ratingId) =>
  api.delete(`/ratings/${ratingId}`);
