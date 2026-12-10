import api from "./axios";

export const getListings = (params = {}) => {
  const {
    characteristics,
    ...regularParams
  } = params;

  const queryParams = {
    ...regularParams,
  };

  if (characteristics) {
    Object.entries(characteristics).forEach(
      ([key, value]) => {
        if (
          value !== "" &&
          value !== null &&
          value !== undefined
        ) {
          queryParams[`characteristics_${key}`] =
            value;
        }
      }
    );
  }

  return api.get("/listings", {
    params: queryParams,
  });
};
// получить ВСЕ объявления (для админки)
export const getAllListings = () => {
  return api.get("/listings");
};

// Получить объявление по уникальному slug
export const getListingBySlug = (slug) =>
  api.get(`/listings/${encodeURIComponent(slug)}`);

export const createListing = (data) =>
  api.post("/listings", data, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });


export const deleteListing = (id) =>
  api.delete(`/listings/${id}`);

export const updateListing = (
  id,
  data
) =>
  api.put(
    `/listings/${id}`,
    data
  );

  export const getListingsCount = (params) =>
  api.get("/listings/count", {
    params,
  });

  export const promoteListing = (id) =>
  api.patch(`/listings/${id}/promote`);

  export const getRadarListings = (params = {}) =>
  api.get("/listings/radar", {
    params,
  });

  // Получить случайную находку
export const getFindListing = () =>
  api.get("/listings/radar", {
    params: {
      mode: "discover",
    },
  });

  // Получить объявления со сниженной ценой
export const getPriceDropListings = (params = {}) =>
  api.get("/listings/price-drop", {
    params,
  });

  // Изменить цену объявления
export const changeListingPrice = (id, price) =>
  api.patch(`/listings/${id}/price`, { price });

// Получить своё объявление по ID для редактирования
export const getListingById = (id) =>
  api.get(`/listings/id/${id}`);