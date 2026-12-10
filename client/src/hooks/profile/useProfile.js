
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import api from "../../api/axios";
import {
  getMyListings,
  getMe,
  updateProfile,
} from "../../api/userApi";
import {
  deleteListing,
  promoteListing,
  changeListingPrice,
} from "../../api/listingApi";
import { uploadImage } from "../../api/uploadApi";
import {
  getSellerRatings,
  replyToRating,
} from "../../api/ratingApi";

import { useAuthStore } from "../../store/authStore";
import { formatPhone } from "../../utils/profile/formatPhone";

export default function useProfile() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";
  const isStaff = isAdmin || isModerator;
  const isBlocked = user?.isBlocked === true;

  // Объявления
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [promotingListingId, setPromotingListingId] = useState(null);
  const [changingPriceListingId, setChangingPriceListingId] =
  useState(null);
  const [promotionCost, setPromotionCost] = useState(10);

  // Вкладки
  const [activeTab, setActiveTab] = useState("listings");

  // Отзывы
  const [ratings, setRatings] = useState([]);
  const [replyRatingId, setReplyRatingId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);

  // Жалобы
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState("");

  // Настройки профиля
  const [profileModal, setProfileModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [withdrawingConsent, setWithdrawingConsent] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    oldPassword: "",
    newPassword: "",
  });

  // Аватар
  const [avatarModal, setAvatarModal] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Загрузка объявлений
  const loadListings = useCallback(async () => {
    try {
      const { data } = await getMyListings();
      setListings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("GET MY LISTINGS ERROR:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Обновление пользователя
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await getMe();

      setUser(data, localStorage.getItem("token"));
    } catch (error) {
      console.error("GET ME ERROR:", error);
    }
  }, [setUser]);

  // Загрузка жалоб
  const loadMyReports = useCallback(async () => {
    if (!user?._id) return;

    setReportsLoading(true);
    setReportsError("");

    try {
      const { data } = await api.get("/reports/my");
      setReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(
        "GET MY REPORTS ERROR:",
        error.response?.data || error
      );

      setReportsError(
        error.response?.data?.message ||
          "Не удалось загрузить ваши жалобы"
      );
    } finally {
      setReportsLoading(false);
    }
  }, [user?._id]);

  // Загрузка отзывов
  const loadRatings = useCallback(async () => {
    if (!user?._id) return;

    try {
      const { data } = await getSellerRatings(user._id);
      setRatings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("GET RATINGS ERROR:", error);
    }
  }, [user?._id]);

  // Первичная загрузка
  useEffect(() => {
    loadListings();
    refreshUser();
  }, [loadListings, refreshUser]);

  useEffect(() => {
    loadMyReports();
  }, [loadMyReports]);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  // Стоимость продвижения
  useEffect(() => {
    const loadPromotionCost = async () => {
      try {
        const { data } = await api.get("/settings");

        setPromotionCost(
          Math.max(1, Number(data?.promotionCost) || 10)
        );
      } catch (error) {
        console.error("GET PROMOTION COST ERROR:", error);
      }
    };

    loadPromotionCost();
  }, []);

  // Синхронизация формы с пользователем
  useEffect(() => {
    if (!user) return;

    setProfileForm((previous) => ({
      ...previous,
      name: user.name || "",
      phone: formatPhone(user.phone || ""),
    }));
  }, [user]);

  // Переход к вкладке жалоб из URL
  useEffect(() => {
    if (searchParams.get("tab") === "reports") {
      setActiveTab("reports");
    }
  }, [searchParams]);

  // Переход к отзыву из URL
  useEffect(() => {
    const reviewId = searchParams.get("review");

    if (!reviewId || !ratings.length) return;

    setActiveTab("ratings");

    const timer = setTimeout(() => {
      const element = document.getElementById(
        `review-${reviewId}`
      );

      if (!element) return;

      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      element.classList.add(
        "ring-2",
        "ring-blue-500",
        "bg-blue-50"
      );

      setTimeout(() => {
        element.classList.remove(
          "ring-2",
          "ring-blue-500",
          "bg-blue-50"
        );
      }, 3000);
    }, 150);

    return () => clearTimeout(timer);
  }, [ratings, searchParams]);

  // Переход к жалобе из URL
  useEffect(() => {
    const reportId = searchParams.get("report");

    if (
      searchParams.get("tab") !== "reports" ||
      !reportId ||
      reportsLoading ||
      !reports.length
    ) {
      return;
    }

    const timer = setTimeout(() => {
      const element = document.getElementById(
        `report-${reportId}`
      );

      if (!element) return;

      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      element.classList.add(
        "ring-2",
        "ring-blue-500",
        "border-blue-300"
      );

      setTimeout(() => {
        element.classList.remove(
          "ring-2",
          "ring-blue-500",
          "border-blue-300"
        );
      }, 3500);
    }, 200);

    return () => clearTimeout(timer);
  }, [reports, reportsLoading, searchParams]);

  // Выход
  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  // Поддержка
  const handleContactAdmin = async () => {
    try {
      const { data: conversation } = await api.post(
        "/chat/admin-conversation"
      );

      if (!conversation?._id) {
        alert("Не удалось открыть чат с администратором");
        return;
      }

      navigate("/messages", {
        state: {
          conversationId: conversation._id,
        },
      });
    } catch (error) {
      console.error("CONTACT ADMIN ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось открыть чат с администратором"
      );
    }
  };

  // Продвижение объявления
  const handlePromote = async (listingId) => {
    if (promotingListingId || isBlocked) return;

    setPromotingListingId(listingId);

    try {
      const { data } = await promoteListing(listingId);

      setListings((previous) =>
        previous.map((item) =>
          item._id === listingId ? data.listing : item
        )
      );

      setUser(
        {
          ...user,
          points: data.points,
        },
        localStorage.getItem("token")
      );

      alert(
        `⭐ Объявление поднято в ТОП!\n\nСписано баллов: ${data.promotionCost}\nОсталось баллов: ${data.points}`
      );
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          "Не удалось поднять объявление в ТОП"
      );

      await refreshUser();
    } finally {
      setPromotingListingId(null);
    }
  };


  // Изменение цены объявления
  const handleChangePrice = async (listingId, price) => {
    if (!listingId || changingPriceListingId || isBlocked) {
      return;
    }

    setChangingPriceListingId(listingId);

    try {
      const { data } = await changeListingPrice(listingId, price);

      if (!data?.listing) {
        throw new Error("Сервер не вернул обновлённое объявление");
      }

      setListings((previous) =>
        previous.map((item) =>
          item._id === listingId ? data.listing : item
        )
      );

      return data;
    } catch (error) {
      console.error(
        "CHANGE LISTING PRICE ERROR:",
        error.response?.data || error
      );

      throw error;
    } finally {
      setChangingPriceListingId(null);
    }
  };


  // Удаление объявления
  const handleDelete = async (id) => {
    if (!id) return;

    setDeleteItem(null);

    try {
      await deleteListing(id);

      setListings((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (error) {
      console.error("DELETE LISTING ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось удалить объявление"
      );
    }
  };

  // Ответ на отзыв
  const handleReplyToRating = async (ratingId) => {
    if (isBlocked || !replyText.trim()) return;

    setReplyLoading(true);

    try {
      const { data } = await replyToRating(
        ratingId,
        replyText
      );

      setRatings((previous) =>
        previous.map((rating) =>
          rating._id === ratingId ? data.rating : rating
        )
      );

      setReplyRatingId(null);
      setReplyText("");
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          "Не удалось сохранить ответ"
      );
    } finally {
      setReplyLoading(false);
    }
  };

  // Выбор аватара
  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Выберите файл изображения");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Размер изображения не должен превышать 5 МБ");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setImagePreview((previous) => {
      if (previous?.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }

      return previewUrl;
    });

    setImageFile(file);
  };

  // Закрытие окна аватара
  const handleCloseAvatar = () => {
    if (uploading) return;

    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview("");
    setImageFile(null);
    setAvatarModal(false);
  };

  // Загрузка аватара
  const handleAvatarUpload = async () => {
    if (!imageFile || uploading) return;

    setUploading(true);

    try {
      const { data } = await uploadImage(imageFile);

      await api.put("/users/avatar", {
        avatar: data.url,
      });

      await refreshUser();

      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      setImageFile(null);
      setImagePreview("");
      setAvatarModal(false);
    } catch (error) {
      console.error("AVATAR UPLOAD ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось сохранить аватар"
      );
    } finally {
      setUploading(false);
    }
  };

  // Обновление профиля
  const handleUpdateProfile = async (event) => {
    event?.preventDefault();

    setProfileError("");
    setProfileMessage("");
    setSavingProfile(true);

    try {
      const payload = {
        name: profileForm.name,
        phone: profileForm.phone,
      };

      if (profileForm.newPassword) {
        payload.oldPassword = profileForm.oldPassword;
        payload.newPassword = profileForm.newPassword;
      }

      const { data } = await updateProfile(payload);

      setUser(
        {
          ...user,
          ...data,
        },
        localStorage.getItem("token")
      );

      setProfileMessage("Профиль изменён");
      setProfileModal(false);

      setProfileForm((previous) => ({
        ...previous,
        oldPassword: "",
        newPassword: "",
      }));
    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
          "Ошибка обновления"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Отзыв согласия на обработку персональных данных
const handleWithdrawConsent = async () => {
  if (withdrawingConsent) return;

  setWithdrawingConsent(true);
  setProfileError("");

  try {
    const { data } = await api.post("/users/withdraw-consent");

    setUser(
      {
        ...user,
        acceptedTerms: false,
        consentStatus: data.consentStatus || "withdrawn",
        consentWithdrawnAt: data.consentWithdrawnAt,
      },
      localStorage.getItem("token")
    );

    setProfileMessage(
      "Ваш отзыв согласия на обработку персональных данных зарегистрирован."
    );

    setProfileModal(false);
  } catch (error) {
    setProfileError(
      error.response?.data?.message ||
        "Не удалось отозвать согласие. Попробуйте ещё раз."
    );
  } finally {
    setWithdrawingConsent(false);
  }
};

// Повторное предоставление согласия
const handleRestoreConsent = async () => {
  if (withdrawingConsent) return;

  setWithdrawingConsent(true);
  setProfileError("");

  try {
    const { data } = await api.post("/users/restore-consent");

    setUser(
      {
        ...user,
        acceptedTerms: true,
        acceptedTermsVersion: data.acceptedTermsVersion,
        acceptedTermsDate: data.acceptedTermsDate,
        consentStatus: "accepted",
        consentWithdrawnAt: null,
      },
      localStorage.getItem("token")
    );

    setProfileMessage(
      "Ваше согласие на обработку персональных данных предоставлено."
    );

    setProfileModal(false);
  } catch (error) {
    setProfileError(
      error.response?.data?.message ||
        "Не удалось предоставить согласие. Попробуйте ещё раз."
    );
  } finally {
    setWithdrawingConsent(false);
  }
};

  return {
    user,
    isAdmin,
    isModerator,
    isStaff,
    isBlocked,

    listings,
    loading,
    deleteItem,
    setDeleteItem,
    promotingListingId,
    changingPriceListingId,
    promotionCost,

    activeTab,
    setActiveTab,

    ratings,
    replyRatingId,
    setReplyRatingId,
    replyText,
    setReplyText,
    replyLoading,

    reports,
    reportsLoading,
    reportsError,
    loadMyReports,

    profileModal,
    setProfileModal,
    savingProfile,
    profileError,
    profileMessage,
    profileForm,
    setProfileForm,

    avatarModal,
    setAvatarModal,
    imagePreview,
    imageFile,
    uploading,

    handleLogout,
    handleContactAdmin,
    handlePromote,
    handleChangePrice,
    handleDelete,
    handleReplyToRating,
    handleAvatarChange,
    handleAvatarUpload,
    handleCloseAvatar,
    handleUpdateProfile,
    refreshUser,
    withdrawingConsent,
    handleWithdrawConsent,
    handleRestoreConsent,
  };
}
