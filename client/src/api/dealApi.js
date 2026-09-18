import api from "./axios";

export const getDeal = async (chatId) => {
  const response = await api.get(`/deal/${chatId}`);
  return response.data;
};

export const requestCompletion = async (chatId) => {
  const response = await api.patch(
    `/deal/${chatId}/request-completion`
  );

  return response.data;
};

export const confirmDeal = async (chatId) => {
  const response = await api.patch(
    `/deal/${chatId}/confirm`
  );

  return response.data;
};

export const cancelDeal = async (chatId, payload) => {
  const response = await api.patch(
    `/deal/${chatId}/cancel`,
    payload
  );

  return response.data;
};