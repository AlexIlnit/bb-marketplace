import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  createListing,
  getListingById,
  updateListing,
} from "../../api/listingApi";

import { useAuthStore } from "../../store/authStore";
import { useCategoryStore } from "../../store/categoryStore";

import { regions } from "../../data/regions";

import useListingCharacteristics from "./useListingCharacteristics";
import useListingImages from "./useListingImages";
import useListingCategories from "./useListingCategories";
import useListingSteps from "./useListingSteps";

export default function useCreateListing() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditing = Boolean(id);

  const user = useAuthStore((state) => state.user);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore(
    (state) => state.fetchCategories
  );

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    region: "",
    city: "",
    category: "",
    condition: "used",
    sellerType: "private",
    showPhone: true,
    allowChat: true,
  });

  const [characteristics, setCharacteristics] = useState({});
  const [isFree, setIsFree] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingListing, setLoadingListing] = useState(isEditing);

  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");

  const imageState = useListingImages();

  const categoryState = useListingCategories({
    categories,
    form,
    setForm,
    setCharacteristics,
  });

  const characteristicState = useListingCharacteristics({
    selectedCategory: categoryState.selectedCategory,
    characteristics,
    setCharacteristics,
  });

  const {
    steps,
    activeStep,
    setActiveStep,
    stepRefs,
    setStepRef,
    sectionIndexes,
    sectionNumbers,
    isStepCompleted,
    progress,
    scrollToStep,
  } = useListingSteps({
    form,
    user,
    characteristicConfig: characteristicState.characteristicConfig,
    characteristics,
    existingImages: imageState.existingImages,
    images: imageState.images,
    isEditing,
    noPhotos: imageState.noPhotos,
    region,
    city,
  });

  // Загружаем категории.
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Заблокированный пользователь не может создавать объявления.
  useEffect(() => {
    if (user?.isBlocked) {
      navigate("/profile", { replace: true });
    }
  }, [user, navigate]);

  // Загрузка объявления для редактирования.
  useEffect(() => {
    if (!isEditing || !id) {
      setLoadingListing(false);
      return;
    }

    let cancelled = false;

    const loadListing = async () => {
      try {
        setLoadingListing(true);

        const response = await getListingById(id);

        if (cancelled) return;

        const listing = response?.data?.listing ?? response?.data;

        if (!listing) {
          throw new Error("Объявление не найдено");
        }

        const categoryId =
          typeof listing.category === "object"
            ? listing.category?._id
            : listing.category;

        let parsedCharacteristics = listing.characteristics || {};

        if (typeof parsedCharacteristics === "string") {
          try {
            parsedCharacteristics = JSON.parse(parsedCharacteristics);
          } catch {
            parsedCharacteristics = {};
          }
        }

        if (
          parsedCharacteristics instanceof Map
        ) {
          parsedCharacteristics = Object.fromEntries(
            parsedCharacteristics
          );
        }

        const listingRegion = listing.region || "";
        const listingCity = listing.city || "";

        setForm({
          title: listing.title || "",
          description: listing.description || "",
          price: listing.price ?? "",
          region: listingRegion,
          city: listingCity,
          category: categoryId || "",
          condition: listing.condition || "used",
          sellerType: listing.sellerType || "private",
          showPhone: listing.showPhone !== false,
          allowChat: listing.allowChat !== false,
        });

        setCharacteristics(parsedCharacteristics);

        setRegion(listingRegion);
        setCity(listingCity);

        setIsFree(
          listing.isFree === true ||
            Number(listing.price) === 0
        );

        imageState.setExistingImages(listing.images || []);
        imageState.setImages([]);
        imageState.setPreviews([]);
        imageState.setNoPhotos(false);

        categoryState.resetCategoryPath();
      } catch (error) {
        if (cancelled) return;

        console.error("Ошибка загрузки объявления:", error);

        alert(
          error?.response?.data?.message ||
            error.message ||
            "Не удалось загрузить объявление"
        );

        navigate("/profile", { replace: true });
      } finally {
        if (!cancelled) {
          setLoadingListing(false);
        }
      }
    };

    loadListing();

    return () => {
      cancelled = true;
    };
  }, [id, isEditing, navigate]);

  // Список городов выбранного региона.
  const availableCities = useMemo(() => {
    if (region === "Все города") {
      return Object.values(regions).flat();
    }

    return region ? regions[region] || [] : [];
  }, [region]);

  // Обновление обычных полей формы.
  const handleChange = useCallback((name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }, []);

  // При смене области сбрасываем выбранный город.
  const handleRegionChange = useCallback((value) => {
    setRegion(value);
    setCity("");

    setForm((previous) => ({
      ...previous,
      region: value,
      city: "",
    }));
  }, []);

  const handleCityChange = useCallback((value) => {
    setCity(value);

    setForm((previous) => ({
      ...previous,
      city: value,
    }));
  }, []);

  const handlePriceChange = useCallback((value) => {
    setForm((previous) => ({
      ...previous,
      price: value,
    }));
  }, []);

  const handleFreeChange = useCallback((value) => {
    setIsFree(value);

    if (value) {
      setForm((previous) => ({
        ...previous,
        price: "0",
      }));
    }
  }, []);

  // Отправка объявления.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const title = form.title.trim();
    const description = form.description.trim();
    const price = isFree ? 0 : Number(form.price);

    if (!title) {
      alert("Введите название объявления");
      return;
    }

    if (!form.category) {
      alert("Выберите категорию");
      return;
    }

    const missingCharacteristic =
      characteristicState.validateRequiredCharacteristics();

    if (missingCharacteristic) {
      alert(
        `Заполните обязательное поле: ${missingCharacteristic.label}`
      );
      return;
    }

    if (!description) {
      alert("Введите описание объявления");
      return;
    }

    if (!isFree && (form.price === "" || !Number.isFinite(price) || price < 0)) {
      alert("Укажите корректную цену");
      return;
    }

    if (!region || !city) {
      alert("Выберите область и город");
      return;
    }

    if (form.showPhone && !user?.phone) {
      alert("Добавьте номер телефона в настройках профиля");
      return;
    }

    if (!form.showPhone && !form.allowChat) {
      alert("Выберите хотя бы один способ связи");
      return;
    }

    const totalImages =
      imageState.existingImages.length + imageState.images.length;

    if (totalImages > imageState.MAX_IMAGES) {
      alert(`Можно добавить не более ${imageState.MAX_IMAGES} фотографий`);
      return;
    }

    if (isEditing && totalImages === 0) {
      alert("Для объявления необходимо оставить хотя бы одну фотографию");
      return;
    }

    if (!isEditing && totalImages === 0 && !imageState.noPhotos) {
      alert("Добавьте хотя бы одну фотографию или выберите публикацию без фотографий");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("price", String(price));
      formData.append("region", region);
      formData.append("city", city);
      formData.append("category", form.category);
      formData.append("condition", form.condition);
      formData.append("sellerType",form.sellerType === "business" ? "company" : form.sellerType || "private");
      formData.append("showPhone", String(form.showPhone));
      formData.append("allowChat", String(form.allowChat));
      formData.append(
        "characteristics",
        JSON.stringify(characteristics)
      );

      formData.append("isFree", String(isFree));
      formData.append("noPhotos", String(imageState.noPhotos));

      if (isEditing) {
        formData.append(
          "existingImages",
          JSON.stringify(imageState.existingImages)
        );
      }

      imageState.images.forEach((image) => {
        formData.append("images", image);
      });

      if (isEditing) {
        await updateListing(id, formData);

        alert(
          "Изменения сохранены. Объявление отправлено на повторную модерацию."
        );

        navigate("/profile");
      } else {
        await createListing(formData);
        navigate("/");
      }
    } catch (error) {
      console.error("Ошибка сохранения объявления:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось сохранить объявление. Попробуйте ещё раз."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    id,
    isEditing,
    user,

    form,
    setForm,
    handleChange,

    characteristics,
    setCharacteristics,

    isFree,
    setIsFree,
    handlePriceChange,
    handleFreeChange,

    loading,
    loadingListing,

    region,
    city,
    availableCities,
    handleRegionChange,
    handleCityChange,

    categories,

    ...imageState,
    ...categoryState,
    ...characteristicState,

    steps,
    activeStep,
    setActiveStep,
    stepRefs,
    setStepRef,
    sectionIndexes,
    sectionNumbers,
    isStepCompleted,
    progress,
    scrollToStep,

    handleSubmit,
  };
}