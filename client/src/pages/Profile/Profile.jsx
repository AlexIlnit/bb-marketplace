import { useEffect, useState } from "react";
import { getMyListings } from "../../api/userApi";
import { useAuthStore } from "../../store/authStore";
import ListingCard from "../../components/listing/ListingCard";
import { Link, useNavigate, useSearchParams} from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import { deleteListing } from "../../api/listingApi";
import { useCategoryStore } from "../../store/categoryStore";
import { uploadImage } from "../../api/uploadApi";
import { getMe } from "../../api/userApi";
import api from "../../api/axios";
import { Helmet } from "react-helmet-async";
import {
  LogOut,
  ShieldAlert,
  MessageCircle,
  AlertTriangle,
  Flag,
  RefreshCw,
  Clock3,
  CheckCircle2,
  XCircle,
  MessageSquareText
} from "lucide-react";
import { updateProfile } from "../../api/userApi";
import { promoteListing } from "../../api/listingApi";
import { getSellerRatings, replyToRating } from "../../api/ratingApi";



export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";
  const isStaff = isAdmin || isModerator;
  const isBlocked = user?.isBlocked === true;

  const [searchParams] = useSearchParams();

  const logout = useAuthStore((s) => s.logout);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  // const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const { categories, fetchCategories } = useCategoryStore();
  // const [imageFile, setImageFile] = useState(null);
  // const [imageUrl, setImageUrl] = useState("");
  // const [uploading, setUploading] = useState(false);
  // const [form, setForm] = useState({
  // title: "",
  // price: "",
  // city: "",
  // description: "",
  //   });
    
const setUser = useAuthStore((s) => s.setUser);
const [savingProfile, setSavingProfile] = useState(false);
const [profileError, setProfileError] = useState("");
const [profileMessage, setProfileMessage] = useState("");
  const [passwordStrength, setPasswordStrength] = useState({
  score: 0,
  text: "",
});

const [ratings, setRatings] = useState([]);
const [activeTab, setActiveTab] = useState("listings");

const [reports, setReports] = useState([]);
const [reportsLoading, setReportsLoading] = useState(false);
const [reportsError, setReportsError] = useState("");

const [replyRatingId, setReplyRatingId] = useState(null);
const [replyText, setReplyText] = useState("");
const [replyLoading, setReplyLoading] = useState(false);

const [promotionCost, setPromotionCost] = useState(10);
const [promotingListingId, setPromotingListingId] = useState(null);

useEffect(() => {
  if (!user?._id) return;

  const loadMyReports = async () => {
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
  };

  loadMyReports();
}, [user?._id]);


useEffect(() => {
  const loadPromotionCost = async () => {
    try {
      const { data } = await api.get("/settings");

      setPromotionCost(
        Math.max(1, Number(data?.promotionCost) || 10)
      );
    } catch (error) {
      console.error(
        "GET PROMOTION COST ERROR:",
        error
      );
    }
  };

  loadPromotionCost();
}, []);


const formatPhone = (value) => {
  let digits = value.replace(/\D/g, "");

  // если удалили всё
  if (!digits) {
    return "";
  }

  // если пользователь удаляет код внутри скобок
  if (value.startsWith("+375") && digits.startsWith("375")) {
    digits = digits.slice(3);
  }


  // максимум 9 цифр после +375
  digits = digits.slice(0, 9);


  let result = "+375";


  if (digits.length > 0) {
    result += " (" + digits.slice(0, 2);
  }

  if (digits.length >= 2) {
    result += ")";
  }


  if (digits.length > 2) {
    result += " " + digits.slice(2, 5);
  }


  if (digits.length > 5) {
    result += "-" + digits.slice(5, 7);
  }


  if (digits.length > 7) {
    result += "-" + digits.slice(7, 9);
  }


  return result;
};

const checkPasswordStrength = (password) => {

  let score = 0;


  if(password.length >= 8){
    score++;
  }

  if(/[a-z]/.test(password)){
    score++;
  }

  if(/[A-Z]/.test(password)){
    score++;
  }

  if(/\d/.test(password)){
    score++;
  }

  if(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)){
    score++;
  }



  let text = "";


  if(score <= 2){
    text = "Слабый пароль";
  }
  else if(score <= 4){
    text = "Средний пароль";
  }
  else{
    text = "Надёжный пароль";
  }


  return {
    score,
    text
  };

};

const handleReplyToRating = async (ratingId) => {
  if (isBlocked || !replyText.trim()) {
    return;
  }

  setReplyLoading(true);

  try {
    const { data } = await replyToRating(
      ratingId,
      replyText
    );

    setRatings((prev) =>
      prev.map((rating) =>
        rating._id === ratingId
          ? data.rating
          : rating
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


const [profileModal, setProfileModal] = useState(false);
const [profileForm, setProfileForm] = useState({
  name: "",
  phone: "",
  oldPassword: "",
  newPassword: "",
});
useEffect(() => {
  if (user) {
    setProfileForm((prev) => ({
      ...prev,
      name: user.name || "",
      phone: formatPhone(user.phone || ""),
    }));
  }
}, [user]);
const refreshUser = async () => {
  try {
    const { data } = await getMe();
    setUser(data, localStorage.getItem("token"));
  } catch (err) {
    console.log("GET ME ERROR", err);
  }
  }

  useEffect(() => {
  if (!user?._id) return;

  const loadRatings = async () => {
    try {
      const { data } = await getSellerRatings(user._id);
      setRatings(data);
    } catch (error) {
      console.error("GET RATINGS ERROR:", error);
    }
  };

  loadRatings();
}, [user?._id]);

useEffect(() => {
  const reviewId = searchParams.get("review");

  if (!reviewId || !ratings.length) {
    return;
  }

  setActiveTab("ratings");

  // Ждём, пока вкладка "Отзывы" отрисуется
  setTimeout(() => {
    const element = document.getElementById(
      `review-${reviewId}`
    );

    if (!element) {
      return;
    }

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
}, [ratings, searchParams]);

useEffect(() => {
  const tab = searchParams.get("tab");

  if (tab === "reports") {
    setActiveTab("reports");
  }
}, [searchParams]);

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

  useEffect(() => {
  loadListings();
  fetchCategories();
  refreshUser();
}, []);



   const handleLogout = () => {
  logout();
  };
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
    console.error(
      "CONTACT ADMIN ERROR:",
      error
    );

    alert(
      error?.response?.data?.message ||
      "Не удалось открыть чат с администратором"
    );
  }
};

  const loadListings = async () => {
  try {
    const { data } = await getMyListings();
    setListings(data);

    
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};
const handlePromote = async (listingId) => {
  if (promotingListingId) return;

  setPromotingListingId(listingId);

  try {
    const { data } = await promoteListing(listingId);

    setListings((prev) =>
      prev.map((item) =>
        item._id === listingId
          ? data.listing
          : item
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

    // Синхронизируем баланс с сервером
    await refreshUser();

  } finally {
    setPromotingListingId(null);
  }
};

const handleDelete = async (id) => {
  setDeleteItem(null); // закрыли сразу

  try {
    await deleteListing(id);

    setListings((prev) =>
      prev.filter((item) => item._id !== id)
    );
  } catch (err) {
    console.error(err);
  }
};
const [avatarModal, setAvatarModal] = useState(false);
const [imagePreview, setImagePreview] = useState("");
const [imageFile, setImageFile] = useState(null);
const [uploading, setUploading] = useState(false);
const handleAvatarUpload = async () => {
  if (!imageFile) return;

  setUploading(true);

  try {
    const { data } = await uploadImage(imageFile);

    await api.put("/users/avatar", {
      avatar: data.url,
    });

    await refreshUser();

    setImageFile(null);
    setImagePreview("");
    setAvatarModal(false);
  } catch (err) {
    console.error("AVATAR UPLOAD ERROR:", err);
    alert(
      err?.response?.data?.message ||
      "Не удалось сохранить аватар"
    );
  } finally {
    setUploading(false);
  }
};

const handleUpdateProfile = async () => {

  setProfileError("");
  setProfileMessage("");
  setSavingProfile(true);

  try {

    const payload = {
      name: profileForm.name,
      phone: profileForm.phone,
    };


    if(profileForm.newPassword){

      payload.oldPassword = profileForm.oldPassword;
      payload.newPassword = profileForm.newPassword;

    }


    const {data} = await updateProfile(payload);


    setUser(
      {
        ...user,
        ...data
      },
      localStorage.getItem("token")
    );


    setProfileMessage("Профиль изменён");

    setTimeout(() => {
  setProfileMessage("");
}, 3000);

setProfileModal(false);


    setProfileForm(prev => ({
      ...prev,
      oldPassword:"",
      newPassword:""
    }));


  } catch(err){

    setProfileError(
      err.response?.data?.message ||
      "Ошибка обновления"
    );

  } finally {

    setSavingProfile(false);

  }

};

  if (loading) {
    return (
      <div className="p-10 text-center">
        Загрузка...
      </div>
    );
  }

 return (
    <MainLayout>
      <Helmet>
  <title>{`Профиль | ${user?.name}`}</title>
  <meta
    name="description"
    content={`Профиль пользователя ${user?.name} и его объявления`}
  />
</Helmet>
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-3">
          Профиль
        </h1>

        {/* УВЕДОМЛЕНИЕ О БЛОКИРОВКЕ */}
{user?.isBlocked && (
  <section
    className="mb-6 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm"
    role="alert"
  >
    <div className="flex items-start gap-3 border-b border-red-100 bg-red-50 p-4 sm:p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
        <ShieldAlert size={25} />
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-extrabold text-red-800">
          Ваш аккаунт заблокирован
        </h2>

        <p className="mt-1 text-sm leading-6 text-red-700">
          Администрация BB ограничила доступ к некоторым возможностям
          вашего аккаунта.
        </p>
      </div>

      <span className="hidden rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-700 sm:inline-flex">
        Блокировка
      </span>
      
    </div>

    <div className="space-y-3 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={18}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div>
          <p className="text-sm font-bold text-slate-800">
            Что ограничено?
          </p>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            Вы не можете размещать новые объявления, редактировать
            существующие и продвигать их в ТОП.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Если вы считаете блокировку ошибочной, обратитесь в службу поддержки.
        </p>

        <button
          type="button"
          onClick={handleContactAdmin}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          <MessageCircle size={16} />
          Связаться с поддержкой
        </button>
      </div>
    </div>
  </section>
)}

{/* PROFILE HEADER */}
<section className="relative mb-7 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">
  {/* Верхняя декоративная панель */}
  <div className="relative overflow-hidden bg-linear-to-br from-[#071632] via-[#102c5c] to-[#1749a0] px-5 py-7 text-white sm:px-8 sm:py-9">
    <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />

    <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      {/* Пользователь */}
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <button
          type="button"
          onClick={() => setAvatarModal(true)}
          aria-label="Изменить фотографию профиля"
          className="group relative h-19 w-19 shrink-0 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10 shadow-xl transition hover:scale-[1.03] sm:h-24 sm:w-24"
        >
          <img
            src={
              user?.avatar ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.name || "BB"
              )}&background=E0ECFF&color=1749A0&size=160`
            }
            alt="Аватар пользователя"
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs font-semibold opacity-0 transition group-hover:opacity-100">
            Изменить
          </span>
        </button>

        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Мой аккаунт
            </span>

            {user?.isBlocked && (
              <span className="rounded-full bg-red-400/15 px-2.5 py-1 text-[10px] font-bold text-red-200">
                Аккаунт заблокирован
              </span>
            )}
          </div>

          <h1 className="truncate text-2xl font-black tracking-tight sm:text-3xl">
            {user?.name || "Мой профиль"}
          </h1>

          

          <button
            type="button"
            onClick={() => setActiveTab("ratings")}
            className="mt-2 inline-flex items-center gap-2 rounded-lg text-sm text-blue-100 transition hover:text-white"
          >
            <span className="text-lg text-amber-300">★</span>
            <span className="font-bold text-white">
              {Number(user?.rating?.average || 0).toFixed(1)}
            </span>
            <span className="text-blue-200">
              · {user?.rating?.count || 0} отзывов
            </span>
            <span aria-hidden="true">→</span>
          </button>

          

          <p className="mt-1.5 text-xs text-blue-200/80">
            На BB с{" "}
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString("ru-RU")
              : "недавнего времени"}
          </p>
        </div>
      </div>

      {/* Баллы */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-sm sm:min-w-47.5 sm:justify-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-2xl">
          ⭐
        </div>
        <div>
          <p className="text-xs font-medium text-blue-200">Ваши баллы</p>
          <p className="mt-0.5 text-3xl font-black leading-none">
            {user?.points || 0}
          </p>
          <p className="mt-1 text-[11px] text-blue-200/80">
            Продвижение — {promotionCost} баллов
          </p>
        </div>
      </div>
    </div>
  </div>

  {/* Быстрые действия */}
<div className="flex flex-wrap items-center gap-3 p-4 sm:px-6 sm:py-5">

  {!user?.isBlocked && (
    <Link
      to="/create-listing"
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
    >
      <span className="text-lg leading-none">+</span>
      Подать объявление
    </Link>
  )}

  {isStaff && (
    <Link
      to="/admin"
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
    >
      <span>🛡️</span>
      {isModerator ? "Панель модератора" : "Панель администратора"}
    </Link>
  )}

  <button
    type="button"
    onClick={() => setProfileModal(true)}
    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
  >
    <span>⚙️</span>
    Настройки профиля
  </button>

  <button
    type="button"
    onClick={handleContactAdmin}
    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
  >
    <span>💬</span>
    Поддержка
  </button>

  {/* Правая часть */}
  <div className="ml-auto flex flex-wrap items-center gap-3">
    <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-500">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
        <span className="text-lg">📦</span>
      </span>
      <span>
        Мои объявления
        <strong className="ml-1.5 text-slate-900">
          {listings.length}
        </strong>
      </span>
    </div>

    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 active:scale-[0.98]"
    >
      <LogOut size={17} />
      <span>Выйти</span>
    </button>
  </div>
</div>
</section>

{/* TABS */}
<div className="mb-6 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
  <div className="grid grid-cols-3 gap-1.5">
    <button
      type="button"
      onClick={() => setActiveTab("listings")}
      className={`flex min-h-13 items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-bold transition ${
        activeTab === "listings"
          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      <span>▦</span>
      <span className="hidden sm:inline">Объявления</span>
      <span className="sm:hidden">Объявл.</span>
      <span className={`rounded-lg px-2 py-0.5 text-xs ${
        activeTab === "listings"
          ? "bg-white/20 text-white"
          : "bg-slate-100 text-slate-600"
      }`}>
        {listings.length}
      </span>
    </button>

    <button
      type="button"
      onClick={() => setActiveTab("ratings")}
      className={`flex min-h-13 items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-bold transition ${
        activeTab === "ratings"
          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      <span>★</span>
      <span>Отзывы</span>
      <span className={`rounded-lg px-2 py-0.5 text-xs ${
        activeTab === "ratings"
          ? "bg-white/20 text-white"
          : "bg-slate-100 text-slate-600"
      }`}>
        {ratings.length}
      </span>
    </button>

    <button
      type="button"
      onClick={() => setActiveTab("reports")}
      className={`flex min-h-13 items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-bold transition ${
        activeTab === "reports"
          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      <Flag size={16} />
      <span>Жалобы</span>
      <span className={`rounded-lg px-2 py-0.5 text-xs ${
        activeTab === "reports"
          ? "bg-white/20 text-white"
          : "bg-slate-100 text-slate-600"
      }`}>
        {reports.length}
      </span>
    </button>
  </div>
</div>


{/* MY LISTINGS */}

{activeTab === "listings" && (

  <section>


{/* Заголовок */}

<div className="
  flex
  flex-col
  sm:flex-row
  sm:items-center
  sm:justify-between
  gap-3
  mb-5
">

  <div>
    <h2 className="
      text-2xl
      font-bold
      text-gray-900
    ">
      Мои объявления
    </h2>

    <p className="text-sm text-gray-500 mt-1">
      {listings.length} объявлений
    </p>
  </div>

  {!user?.isBlocked && (
    <Link
      to="/create-listing"
      className="
        inline-flex
        items-center
        justify-center
        px-4
        py-2.5
        rounded-xl
        bg-blue-600
        hover:bg-blue-700
        text-white
        text-sm
        font-medium
        transition
      "
    >
      + Добавить объявление
    </Link>
  )}

</div>


{listings.length === 0 ? (

  /* EMPTY */

  <div className="
    bg-white
    border
    border-gray-200
    rounded-2xl
    p-10
    text-center
  ">

    <div className="text-5xl mb-4">
      📦
    </div>

    <h3 className="
      text-lg
      font-semibold
      text-gray-900
    ">
      У вас пока нет объявлений
    </h3>

    <p className="
      text-sm
      text-gray-500
      mt-1
      mb-5
    ">
      Создайте первое объявление
    </p>

    {!user?.isBlocked && (
      <Link
        to="/create-listing"
        className="
          inline-flex
          bg-blue-600
          hover:bg-blue-700
          text-white
          px-5
          py-2.5
          rounded-xl
          text-sm
          font-medium
        "
      >
        Создать объявление
      </Link>
    )}

  </div>

) : (

  /* LISTINGS */

  <div className="
    grid
    grid-cols-1
    sm:grid-cols-2
    lg:grid-cols-3
    xl:grid-cols-4
    gap-5
  ">

    {listings.map((listing, index) => (

      <div
        key={listing._id}
        className="
          bg-white
          rounded-2xl
          overflow-hidden
          border
          border-gray-200
          shadow-sm
          hover:shadow-md
          transition
          flex
          flex-col
        "
      >

        {/* ТОВАР */}

        <ListingCard listing={listing} 
        priority={index === 0}
        />


        {/* УПРАВЛЕНИЕ */}

        <div className="
          border-t
          border-gray-100
          p-3
          bg-gray-50/50
        ">


          {/* СТАТУС */}

          <div className="mb-3">

            {listing.status === "pending" && (

              <div className="
                flex
                items-center
                gap-2
                px-3
                py-2
                rounded-xl
                bg-yellow-50
                border
                border-yellow-200
                text-yellow-700
                text-xs
                font-medium
              ">
                <span>⏳</span>
                <span>На модерации</span>
              </div>

            )}


            {listing.status === "approved" && (

              <div className="
                flex
                items-center
                gap-2
                px-3
                py-2
                rounded-xl
                bg-green-50
                border
                border-green-200
                text-green-700
                text-xs
                font-medium
              ">
                <span>✓</span>
                <span>Опубликовано</span>
              </div>

            )}


            {listing.status === "rejected" && (

              <div className="
                flex
                items-center
                gap-2
                px-3
                py-2
                rounded-xl
                bg-red-50
                border
                border-red-200
                text-red-700
                text-xs
                font-medium
              ">
                <span>✕</span>
                <span>Отклонено модератором</span>
              </div>

            )}

          </div>


          {/* ПРОДВИЖЕНИЕ */}

          {!user?.isBlocked &&
            listing.status === "approved" && (

            listing.isTop &&
            listing.topUntil &&
            new Date(listing.topUntil) > new Date() ? (

              <div className="
                mb-2
                w-full
                py-2
                rounded-xl
                bg-yellow-50
                border
                border-yellow-200
                text-yellow-700
                text-xs
                font-semibold
                text-center
              ">
                ⭐ Объявление в ТОП
              </div>

            ) : (

              <button
  type="button"
  disabled={promotingListingId !== null}
  onClick={() => handlePromote(listing._id)}
  className="
    mb-2
    w-full
    py-2.5
    rounded-xl
    bg-yellow-400
    hover:bg-yellow-500
    text-yellow-950
    text-xs
    font-semibold
    transition
    disabled:opacity-50
    disabled:cursor-not-allowed
  "
>
  {promotingListingId === listing._id
    ? "⏳ Продвижение..."
    : `⭐ Поднять в ТОП · ${promotionCost} баллов`}
</button>

            )
          )}


          {/* ОСНОВНЫЕ ДЕЙСТВИЯ */}

          <div className="
            grid
            grid-cols-2
            gap-2
          ">


            {!user?.isBlocked && (

              listing.status === "rejected" ? (

                <button
  type="button"
  onClick={() => navigate(`/edit-listing/${listing._id}`)}
  className="
    py-2
    rounded-xl
    bg-orange-50
    hover:bg-orange-100
    text-orange-600
    text-xs
    font-semibold
    transition
  "
>
  Исправить
</button>

              ) : (

                <button
  type="button"
  onClick={() => navigate(`/edit-listing/${listing._id}`)}
  className="
    py-2
    rounded-xl
    bg-blue-50
    hover:bg-blue-100
    text-blue-600
    text-xs
    font-semibold
    transition
  "
>
  Редактировать
</button>

              )

            )}


            {!user?.isBlocked && (

              <button
                type="button"
                onClick={() =>
                  setDeleteItem(listing)
                }
                className="
                  py-2
                  rounded-xl
                  bg-red-50
                  hover:bg-red-100
                  text-red-600
                  text-xs
                  font-semibold
                  transition
                "
              >
                Удалить
              </button>

            )}


            {user?.isBlocked && (

              <div className="
                col-span-2
                py-2
                text-center
                rounded-xl
                bg-gray-100
                text-gray-400
                text-xs
              ">
                Управление недоступно
              </div>

            )}

          </div>

        </div>

      </div>

    ))}

  </div>

)}

  </section>
)}


  </div>





{/* RATINGS */}
{activeTab === "ratings" && (
  <div className="space-y-6">

    {/* ОБЩИЙ РЕЙТИНГ */}
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-100/60 blur-3xl" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="m12 2.8 2.85 5.78 6.38.93-4.62 4.5 1.09 6.36L12 17.36l-5.7 3 1.09-6.36-4.62-4.5 6.38-.93L12 2.8Z" />
              </svg>
            </span>
            Репутация продавца
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <span className="text-5xl font-black tracking-tight text-slate-900">
              {Number(user?.rating?.average || 0).toFixed(1)}
            </span>

            <div className="pb-1">
              <div className="text-xl leading-none tracking-[0.12em] text-amber-400">
                ★★★★★
              </div>
              <div className="mt-2 text-sm text-slate-500">
                На основе {user?.rating?.count || 0}{" "}
                {(() => {
                  const count = Number(user?.rating?.count || 0);
                  const mod10 = count % 10;
                  const mod100 = count % 100;

                  if (mod100 >= 11 && mod100 <= 14) return "отзывов";
                  if (mod10 === 1) return "отзыва";
                  if (mod10 >= 2 && mod10 <= 4) return "отзывов";
                  return "отзывов";
                })()}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 sm:max-w-56">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
              <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div className="font-bold text-slate-800">Мнение покупателей</div>
            <div className="mt-0.5 text-xs leading-5 text-slate-500">
              Отзывы помогают другим выбрать продавца
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* ЗАГОЛОВОК СПИСКА */}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Отзывы покупателей
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Реальные впечатления о сотрудничестве
        </p>
      </div>

      {ratings.length > 0 && (
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-600">
          {ratings.length} {ratings.length === 1 ? "отзыв" : "отзывов в списке"}
        </span>
      )}
    </div>

    {/* ПУСТОЕ СОСТОЯНИЕ */}
    {ratings.length === 0 && (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:py-16">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-8 w-8">
            <path d="M7 3.5h10A3.5 3.5 0 0 1 20.5 7v7a3.5 3.5 0 0 1-3.5 3.5h-5L7 21v-3.5A3.5 3.5 0 0 1 3.5 14V7A3.5 3.5 0 0 1 7 3.5Z" strokeLinejoin="round" />
            <path d="m12 6.5 1.6 3.2 3.5.5-2.55 2.5.6 3.5-3.15-1.65-3.15 1.65.6-3.5-2.55-2.5 3.5-.5L12 6.5Z" strokeLinejoin="round" />
          </svg>
        </div>

        <h4 className="mt-5 text-lg font-bold text-slate-900">
          Пока нет отзывов
        </h4>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          Когда покупатели поделятся впечатлениями о сделках, здесь появятся их оценки и комментарии.
        </p>
      </div>
    )}

    {/* СПИСОК ОТЗЫВОВ */}
    <div className="space-y-4">
      {ratings.map((rating) => {
        const buyer = rating?.buyer || null;
        const buyerAvatar = buyer?.avatar || "/default-avatar.png";
        const buyerName = buyer?.name || "Удалённый пользователь";

        const stars = Math.max(
          0,
          Math.min(5, Number(rating?.stars) || 0)
        );

        const hasReply = Boolean(rating?.sellerReply?.text);
        const isReplyOpen = replyRatingId === rating?._id;

        return (
          <article
            key={rating?._id}
            id={`review-${rating?._id}`}
            className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-slate-300 hover:shadow-md"
          >
            <div className="p-4 sm:p-6">

              {/* ПОКУПАТЕЛЬ И ОЦЕНКА */}
              <div className="flex items-start gap-3 sm:gap-4">
                <img
                  src={buyerAvatar}
                  alt={buyerName}
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-2xl border border-slate-100 bg-slate-50 object-cover sm:h-14 sm:w-14"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith("/default-avatar.png")) {
                      e.currentTarget.src = "/default-avatar.png";
                    }
                  }}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h4 className="max-w-full truncate font-bold text-slate-900">
                      {buyerName}
                    </h4>

                    {buyer?.name && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                          <path fillRule="evenodd" d="M10 1.5 12.3 3l2.75-.05.8 2.63 2.2 1.65-.9 2.6.9 2.6-2.2 1.65-.8 2.63-2.75-.05L10 18.5l-2.3-1.5-2.75.05-.8-2.63-2.2-1.65.9-2.6-.9-2.6 2.2-1.65.8-2.63 2.75.05L10 1.5Zm3.2 6.1a.75.75 0 0 1 .1 1.06l-3.7 4.4a.75.75 0 0 1-1.1.05l-2-1.9a.75.75 0 1 1 1.04-1.08l1.42 1.35 3.18-3.78a.75.75 0 0 1 1.06-.1Z" clipRule="evenodd" />
                        </svg>
                        Покупатель
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className="text-lg leading-none tracking-widest text-amber-400"
                      aria-label={`Оценка: ${stars} из 5`}
                    >
                      {"★".repeat(stars)}
                      <span className="text-slate-200">
                        {"★".repeat(5 - stars)}
                      </span>
                    </span>

                    <span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
                      {stars}/5
                    </span>
                  </div>
                </div>

                {rating?.createdAt && (
                  <time
                    dateTime={rating.createdAt}
                    className="shrink-0 pt-1 text-xs text-slate-400"
                  >
                    {new Date(rating.createdAt).toLocaleDateString("ru-RU")}
                  </time>
                )}
              </div>

              {/* ТЕКСТ ОТЗЫВА */}
              {rating?.comment ? (
                <div className="mt-5 rounded-2xl bg-slate-50 p-4 sm:ml-18">
                  <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700">
                    {rating.comment}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm italic text-slate-400 sm:ml-18">
                  Покупатель оставил только оценку без комментария.
                </p>
              )}

              {/* ОТВЕТ ПРОДАВЦА */}
              {hasReply && (
                <div className="mt-4 sm:ml-18">
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-emerald-900">
                          Ответ продавца
                        </div>
                        <div className="text-xs text-emerald-700/80">
                          Комментарий к отзыву
                        </div>
                      </div>

                      {rating.sellerReply.updatedAt && (
                        <time
                          dateTime={rating.sellerReply.updatedAt}
                          className="text-xs text-emerald-700/70"
                        >
                          {new Date(
                            rating.sellerReply.updatedAt
                          ).toLocaleDateString("ru-RU")}
                        </time>
                      )}
                    </div>

                    <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700">
                      {rating.sellerReply.text}
                    </p>
                  </div>
                </div>
              )}

              {/* КНОПКИ УПРАВЛЕНИЯ */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:ml-18">
                <span className="text-xs text-slate-400">
                  {hasReply ? "Вы ответили на этот отзыв" : "Ответьте, чтобы поддержать диалог"}
                </span>

                {!isBlocked && (
  <button
    type="button"
    onClick={() => {
      if (isReplyOpen) {
        setReplyRatingId(null);
        setReplyText("");
      } else {
        setReplyRatingId(rating?._id);
        setReplyText(rating?.sellerReply?.text || "");
      }
    }}
    className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition focus:outline-none focus:ring-4 ${
      isReplyOpen
        ? "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus:ring-slate-100"
        : hasReply
          ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 focus:ring-emerald-100"
          : "bg-blue-600 text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 focus:ring-blue-100"
    }`}
  >
    {isReplyOpen ? "Закрыть" : hasReply ? "Изменить ответ" : "Ответить на отзыв"}
  </button>
)}
              </div>

              {/* ФОРМА ОТВЕТА */}
              {!isBlocked && isReplyOpen && (
                <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:ml-18 sm:p-5">
                  <label
                    htmlFor={`reply-${rating?._id}`}
                    className="mb-2 block text-sm font-bold text-slate-800"
                  >
                    Ваш ответ покупателю
                  </label>

                  <textarea
                    id={`reply-${rating?._id}`}
                    name={`reply-${rating?._id}`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value.slice(0, 500))}
                    maxLength={500}
                    rows={4}
                    placeholder="Поблагодарите за отзыв или прокомментируйте впечатления покупателя..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className={`text-xs ${replyText.length >= 480 ? "font-semibold text-amber-600" : "text-slate-400"}`}>
                      {replyText.length}/500 символов
                    </span>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyRatingId(null);
                          setReplyText("");
                        }}
                        disabled={replyLoading}
                        className="min-h-10 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Отмена
                      </button>

                      <button
                        type="button"
                        disabled={replyLoading || !replyText.trim() || replyText.length > 500}
                        onClick={() => handleReplyToRating(rating?._id)}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                      >
                        {replyLoading ? (
                          <>
                            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 animate-spin">
                              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity=".25" />
                              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                            </svg>
                            Сохранение...
                          </>
                        ) : (
                          <>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Сохранить ответ
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  </div>
)}

{/* MY REPORTS */}
{activeTab === "reports" && (
  <section className="space-y-6">

    {/* Заголовок */}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          Мои жалобы
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          История обращений и ответы администрации BB
        </p>
      </div>

      <button
        type="button"
        onClick={async () => {
          setReportsLoading(true);
          setReportsError("");

          try {
            const { data } = await api.get("/reports/my");
            setReports(Array.isArray(data) ? data : []);
          } catch (error) {
            setReportsError(
              error.response?.data?.message ||
              "Не удалось обновить список жалоб"
            );
          } finally {
            setReportsLoading(false);
          }
        }}
        disabled={reportsLoading}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
      >
        <RefreshCw
          size={16}
          className={reportsLoading ? "animate-spin" : ""}
        />
        Обновить
      </button>
    </div>

    {/* Счётчики */}
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[
        {
          label: "Всего",
          value: reports.length,
          color: "bg-slate-100 text-slate-700",
        },
        {
          label: "Новые",
          value: reports.filter((r) => r.status === "new").length,
          color: "bg-blue-50 text-blue-700",
        },
        {
          label: "Рассматриваются",
          value: reports.filter((r) => r.status === "in_review").length,
          color: "bg-amber-50 text-amber-700",
        },
        {
          label: "Завершены",
          value: reports.filter(
            (r) => ["resolved", "rejected"].includes(r.status)
          ).length,
          color: "bg-emerald-50 text-emerald-700",
        },
      ].map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="text-xs font-medium text-slate-500">
            {item.label}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-2xl font-black text-slate-900">
              {item.value}
            </span>
            <span className={`rounded-lg px-2 py-1 text-xs font-bold ${item.color}`}>
              {item.label === "Всего" ? "Все" : item.label}
            </span>
          </div>
        </div>
      ))}
    </div>

    {/* Ошибка */}
    {reportsError && (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {reportsError}
      </div>
    )}

    {/* Загрузка */}
    {reportsLoading && reports.length === 0 && (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <RefreshCw className="mx-auto animate-spin text-blue-600" size={28} />
        <p className="mt-3 text-sm text-slate-500">
          Загружаем ваши жалобы...
        </p>
      </div>
    )}

    {/* Пустое состояние */}
    {!reportsLoading && !reportsError && reports.length === 0 && (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Flag size={30} />
        </div>

        <h3 className="mt-5 text-lg font-bold text-slate-900">
          Вы ещё не отправляли жалобы
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Если вы заметите подозрительное или нарушающее правила объявление,
          вы сможете отправить жалобу. Ответ администрации появится здесь.
        </p>

        <Link
          to="/"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          Перейти к объявлениям
        </Link>
      </div>
    )}

    {/* Список жалоб */}
    <div className="space-y-4">
      {reports.map((report) => {
        const statusInfo = {
          new: {
            label: "Новая",
            icon: <Clock3 size={15} />,
            style: "bg-blue-50 text-blue-700 border-blue-200",
          },
          in_review: {
            label: "На рассмотрении",
            icon: <RefreshCw size={15} />,
            style: "bg-amber-50 text-amber-700 border-amber-200",
          },
          resolved: {
            label: "Решена",
            icon: <CheckCircle2 size={15} />,
            style: "bg-emerald-50 text-emerald-700 border-emerald-200",
          },
          rejected: {
            label: "Отклонена",
            icon: <XCircle size={15} />,
            style: "bg-red-50 text-red-700 border-red-200",
          },
        };

        const status = statusInfo[report.status] || statusInfo.new;

        return (
          <article
            key={report._id}
            id={`report-${report._id}`}
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300"
          >
            {/* Верхняя часть */}
            <div className="flex flex-col gap-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Обращение
                    </span>
                    <span className="text-xs text-slate-400">
                      № {String(report._id).slice(-8).toUpperCase()}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {report.reason}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Отправлено:{" "}
                    {report.createdAt
                      ? new Date(report.createdAt).toLocaleString("ru-RU")
                      : "—"}
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${status.style}`}
                >
                  {status.icon}
                  {status.label}
                </span>
              </div>

              {/* Объявление */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="text-xs font-semibold text-slate-400">
                  Объявление
                </div>

                {report.listing ? (
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/listing/${report.listing._id}`}
                      className="min-w-0 text-sm font-bold text-blue-700 transition hover:text-blue-900 hover:underline"
                    >
                      {report.listing.title || "Объявление"}
                    </Link>

                    {report.listing.price != null && (
                      <span className="shrink-0 text-sm font-bold text-slate-900">
                        {Number(report.listing.price).toLocaleString("ru-RU")} BYN
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    Объявление больше недоступно
                  </p>
                )}
              </div>

              {/* Комментарий пользователя */}
              {report.details && (
                <div>
                  <div className="text-xs font-bold text-slate-500">
                    Ваш комментарий
                  </div>
                  <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-700">
                    {report.details}
                  </p>
                </div>
              )}
            </div>

            {/* Ответ администрации */}
            <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5">
              {report.adminComment?.trim() ? (
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <MessageSquareText size={18} />
                    </span>

                    <div className="min-w-0">
                      <div className="text-sm font-bold text-blue-950">
                        Ответ администрации BB
                      </div>
                      <div className="text-xs text-blue-700/70">
                        {report.reviewedBy?.name
                          ? `Ответил: ${report.reviewedBy.name}`
                          : "Официальный ответ"}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700">
                    {report.adminComment}
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Clock3 size={18} />
                  </span>

                  <div>
                    <div className="text-sm font-bold text-slate-700">
                      Ожидается ответ администрации
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Мы рассмотрим ваше обращение. Когда появится ответ,
                      он отобразится в этом разделе.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  </section>
)}


{deleteItem && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

    <div className="bg-white p-6 rounded-xl w-90">

      <h2 className="text-xl font-bold mb-2">
        Удалить объявление?
      </h2>

      <p className="text-gray-600 mb-4">
        "{deleteItem.title}" будет удалено без возможности восстановления.
      </p>

      <div className="flex justify-end gap-2">

        <button
          onClick={() => setDeleteItem(null)}
          className="px-3 py-1"
        >
          Отмена
        </button>

        <button
          onClick={() => handleDelete(deleteItem._id)}
          className="bg-red-600 text-white px-3 py-1 rounded"
        >
          Удалить
        </button>

      </div>

    </div>

  </div>
)}
{avatarModal && (
  <div
    className="
      fixed
      inset-0
      bg-black/50
      z-50
      flex
      items-center
      justify-center
    "
    onClick={() => setAvatarModal(false)}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="
        bg-white
        rounded-2xl
        p-6
        w-full
        max-w-md
      "
    >
      <h2 className="text-xl font-bold mb-4">
        Изменить аватар
      </h2>

      <div className="flex justify-center mb-4">
        <img
          src={
            imagePreview ||
            user?.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              user?.name || ""
            )}`
          }
          alt=""
          className="
            w-32
            h-32
            rounded-full
            object-cover
            border
          "
        />
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files[0];
          setImageFile(file);

          if (file) {
            setImagePreview(
              URL.createObjectURL(file)
            );
          }
        }}
      />

      <div className="flex gap-2 mt-6">
        <button
          onClick={() => setAvatarModal(false)}
          className="
            flex-1
            bg-gray-200
            py-2
            rounded-xl
          "
        >
          Отмена
        </button>

        <button
  type="button"
  onClick={handleAvatarUpload}
  disabled={!imageFile || uploading}
  className="
    flex-1
    bg-blue-600
    hover:bg-blue-700
    text-white
    py-2
    rounded-xl
    disabled:bg-gray-300
    disabled:cursor-not-allowed
  "
>
  {uploading ? "Сохранение..." : "Сохранить"}
</button>
      </div>
    </div>
  </div>
)}
{profileModal && (
  <div
    className="
  fixed inset-0
  z-[100]
  flex
  items-start
  justify-center
  overflow-y-auto
  overscroll-contain
  bg-slate-950/60
  backdrop-blur-sm
  p-2
  sm:items-center
  sm:p-4
"
    onClick={() => setProfileModal(false)}
  >

    <div
      onClick={(e) => e.stopPropagation()}
      className="
  relative
  flex
  w-full
  max-w-2xl
  h-[calc(100dvh-1rem)]
  max-h-[900px]
  min-h-0
  flex-col
  overflow-hidden
  rounded-2xl
  bg-gray-50
  shadow-2xl
  sm:h-auto
  sm:max-h-[90dvh]
  sm:rounded-3xl
"
    >

      {/* ================= HEADER ================= */}

      <div className="
        bg-white
        px-5
        md:px-7
        py-5
        border-b
        border-gray-100
        flex
        items-center
        justify-between
        shrink-0
      ">

        <div>
          <h2 className="
            text-xl
            md:text-2xl
            font-bold
            text-gray-900
          ">
            Настройки профиля
          </h2>

          <p className="
            text-xs
            md:text-sm
            text-gray-400
            mt-1
          ">
            Управляйте личными данными и безопасностью
          </p>
        </div>

        <button
          type="button"
          onClick={() => setProfileModal(false)}
          className="
            w-9
            h-9
            rounded-full
            bg-gray-100
            hover:bg-gray-200
            text-gray-500
            flex
            items-center
            justify-center
            text-lg
            transition
          "
        >
          ×
        </button>

      </div>


      {/* ================= CONTENT ================= */}

      <div className="
        overflow-y-auto
        p-4
        md:p-6
        space-y-4
      ">


        {/* ================= PROFILE CARD ================= */}

        <div className="
          bg-white
          rounded-2xl
          border
          border-gray-100
          overflow-hidden
        ">

          <div className="
            px-5
            py-4
            border-b
            border-gray-100
          ">

            <h3 className="
              font-semibold
              text-gray-900
            ">
              Профиль
            </h3>

            <p className="
              text-xs
              text-gray-400
              mt-1
            ">
              Основная информация о вас
            </p>

          </div>


          <div className="p-5">

            {/* AVATAR */}

            <div className="
              flex
              items-center
              gap-4
              mb-6
            ">

              <div className="relative">

                <img
                  src={
                    user?.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user?.name || ""
                    )}&background=random`
                  }
                  alt=""
                  className="
                    w-20
                    h-20
                    rounded-full
                    object-cover
                    border-4
                    border-gray-50
                    shadow-sm
                  "
                />

                <button
                  type="button"
                  onClick={() => {
                    setProfileModal(false);
                    setAvatarModal(true);
                  }}
                  className="
                    absolute
                    right-0
                    bottom-0
                    w-7
                    h-7
                    rounded-full
                    bg-blue-600
                    hover:bg-blue-700
                    text-white
                    flex
                    items-center
                    justify-center
                    text-xs
                    border-2
                    border-white
                    transition
                  "
                  title="Изменить фото"
                >
                  ✎
                </button>

              </div>


              <div>

                <div className="
                  font-semibold
                  text-gray-900
                ">
                  {user?.name}
                </div>

                <div className="
                  text-xs
                  text-gray-400
                  mt-1
                ">
                  Фото профиля
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileModal(false);
                    setAvatarModal(true);
                  }}
                  className="
                    text-xs
                    text-blue-600
                    hover:underline
                    mt-2
                  "
                >
                  Изменить фотографию
                </button>

              </div>

            </div>


            {/* NAME */}

            <div className="mb-4">

              <label className="
                block
                text-xs
                font-medium
                text-gray-500
                mb-1.5
              ">
                Имя
              </label>

              <input
                type="text"
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    name: e.target.value,
                  })
                }
                placeholder="Введите имя"
                className="
                  w-full
                  bg-gray-50
                  border
                  border-gray-200
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  text-gray-900
                  outline-none
                  transition
                  focus:bg-white
                  focus:border-blue-500
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </div>


            {/* EMAIL */}

            <div className="mb-4">

              <label className="
                block
                text-xs
                font-medium
                text-gray-500
                mb-1.5
              ">
                Email
              </label>

              <div className="
                flex
                items-center
                gap-3
                bg-gray-50
                border
                border-gray-200
                rounded-xl
                px-4
                py-3
              ">

                <span className="text-gray-400">
                  ✉
                </span>

                <span className="
                  text-sm
                  text-gray-700
                  truncate
                ">
                  {user?.email}
                </span>

                <span className="
                  ml-auto
                  text-[10px]
                  px-2
                  py-1
                  rounded-full
                  bg-green-100
                  text-green-600
                  font-medium
                ">
                  подтверждён
                </span>

              </div>

              <p className="
                text-[11px]
                text-gray-400
                mt-1.5
              ">
                Email используется для входа в аккаунт
              </p>

            </div>


            {/* PHONE */}

            <div>

              <label className="
                block
                text-xs
                font-medium
                text-gray-500
                mb-1.5
              ">
                Телефон
              </label>

              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => {

                  let value = e.target.value;

                  if (value === "") {
                    setProfileForm({
                      ...profileForm,
                      phone: "",
                    });
                    return;
                  }

                  let digits = value.replace(/\D/g, "");

                  if (digits.startsWith("375")) {
                    digits = digits.substring(3);
                  }

                  digits = digits.substring(0, 9);

                  let result = "";

                  if (digits.length > 0) {
                    result = "+375 (";
                  }

                  if (digits.length > 0) {
                    result += digits.substring(0, 2);
                  }

                  if (digits.length >= 2) {
                    result += ")";
                  }

                  if (digits.length > 2) {
                    result += " " + digits.substring(2, 5);
                  }

                  if (digits.length > 5) {
                    result += "-" + digits.substring(5, 7);
                  }

                  if (digits.length > 7) {
                    result += "-" + digits.substring(7, 9);
                  }

                  setProfileForm({
                    ...profileForm,
                    phone: result,
                  });

                }}
                placeholder="+375 (29) 123-45-67"
                className="
                  w-full
                  bg-gray-50
                  border
                  border-gray-200
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  outline-none
                  transition
                  focus:bg-white
                  focus:border-blue-500
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </div>

          </div>

        </div>


        {/* ================= SECURITY ================= */}

        <div className="
          bg-white
          rounded-2xl
          border
          border-gray-100
          overflow-hidden
        ">

          <div className="
            px-5
            py-4
            border-b
            border-gray-100
          ">

            <div className="
              flex
              items-center
              gap-3
            ">

              <div className="
                w-9
                h-9
                rounded-xl
                bg-blue-50
                text-blue-600
                flex
                items-center
                justify-center
              ">
                🔒
              </div>

              <div>

                <h3 className="
                  font-semibold
                  text-gray-900
                ">
                  Безопасность
                </h3>

                <p className="
                  text-xs
                  text-gray-400
                  mt-0.5
                ">
                  Управление паролем аккаунта
                </p>

              </div>

            </div>

          </div>


          <div className="p-5">

            <div className="
              grid
              md:grid-cols-2
              gap-4
            ">

              {/* OLD PASSWORD */}

              <div>

                <label className="
                  block
                  text-xs
                  font-medium
                  text-gray-500
                  mb-1.5
                ">
                  Текущий пароль
                </label>

                <input
                  type="password"
                  value={profileForm.oldPassword}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      oldPassword: e.target.value,
                    })
                  }
                  placeholder="Введите текущий пароль"
                  className="
                    w-full
                    bg-gray-50
                    border
                    border-gray-200
                    rounded-xl
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:bg-white
                    focus:border-blue-500
                    focus:ring-4
                    focus:ring-blue-500/10
                  "
                />

              </div>


              {/* NEW PASSWORD */}

              <div>

                <label className="
                  block
                  text-xs
                  font-medium
                  text-gray-500
                  mb-1.5
                ">
                  Новый пароль
                </label>

                <input
                  type="password"
                  value={profileForm.newPassword}
                  onChange={(e) => {

                    const value = e.target.value;

                    setProfileForm({
                      ...profileForm,
                      newPassword: value,
                    });

                    setPasswordStrength(
                      checkPasswordStrength(value)
                    );

                  }}
                  placeholder="Введите новый пароль"
                  className="
                    w-full
                    bg-gray-50
                    border
                    border-gray-200
                    rounded-xl
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:bg-white
                    focus:border-blue-500
                    focus:ring-4
                    focus:ring-blue-500/10
                  "
                />

              </div>

            </div>


            {/* PASSWORD STRENGTH */}

            {profileForm.newPassword && (
              <div className="mt-4">

                <div className="
                  flex
                  gap-1
                  h-1.5
                ">

                  {[1, 2, 3, 4, 5].map((item) => (

                    <div
                      key={item}
                      className={`
                        flex-1
                        rounded-full
                        transition
                        ${
                          item <= passwordStrength.score
                            ? passwordStrength.score <= 2
                              ? "bg-red-500"
                              : passwordStrength.score <= 4
                                ? "bg-yellow-400"
                                : "bg-green-500"
                            : "bg-gray-200"
                        }
                      `}
                    />

                  ))}

                </div>

                <div className="
                  flex
                  justify-between
                  mt-2
                ">

                  <span className="
                    text-xs
                    text-gray-400
                  ">
                    Надёжность пароля
                  </span>

                  <span
                    className={`
                      text-xs
                      font-medium
                      ${
                        passwordStrength.score <= 2
                          ? "text-red-500"
                          : passwordStrength.score <= 4
                            ? "text-yellow-600"
                            : "text-green-600"
                      }
                    `}
                  >
                    {passwordStrength.text}
                  </span>

                </div>

              </div>
            )}

          </div>

        </div>


        {/* ================= AGREEMENT ================= */}

        <div className="
          bg-white
          rounded-2xl
          border
          border-gray-100
          overflow-hidden
        ">

          <div className="
            px-5
            py-4
            border-b
            border-gray-100
          ">

            <h3 className="
              font-semibold
              text-gray-900
            ">
              Согласия и документы
            </h3>

          </div>


          <div className="p-5">

            <div className="
              flex
              items-start
              gap-3
            ">

              <div className="
                w-9
                h-9
                rounded-xl
                bg-green-50
                text-green-600
                flex
                items-center
                justify-center
                shrink-0
              ">
                ✓
              </div>

              <div className="min-w-0">

                <div className="
                  font-medium
                  text-sm
                  text-gray-900
                ">
                  Пользовательское соглашение
                </div>

                <div className="
                  text-xs
                  text-gray-400
                  mt-1
                ">
                  Согласие принято{" "}
                  {user?.acceptedTermsDate
                    ? new Date(
                        user.acceptedTermsDate
                      ).toLocaleDateString("ru-RU")
                    : "-"
                  }
                </div>

                <div className="
                  flex
                  flex-wrap
                  gap-4
                  mt-3
                ">

                  <Link
                    to="/terms"
                    target="_blank"
                    className="
                      text-xs
                      text-blue-600
                      hover:underline
                    "
                  >
                    Пользовательское соглашение
                  </Link>

                  <Link
                    to="/privacy"
                    target="_blank"
                    className="
                      text-xs
                      text-blue-600
                      hover:underline
                    "
                  >
                    Политика данных
                  </Link>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* ERROR */}

        {profileError && (
          <div className="
            bg-red-50
            border
            border-red-200
            text-red-600
            rounded-xl
            px-4
            py-3
            text-sm
          ">
            {profileError}
          </div>
        )}

      </div>


      {/* ================= FOOTER ================= */}

      <div className="
        bg-white
        border-t
        border-gray-100
        p-4
        md:px-6
        flex
        gap-3
        shrink-0
      ">

        <button
          type="button"
          onClick={() => setProfileModal(false)}
          className="
            flex-1
            md:flex-none
            md:px-6
            py-3
            rounded-xl
            bg-gray-100
            hover:bg-gray-200
            text-gray-700
            text-sm
            font-medium
            transition
          "
        >
          Отмена
        </button>

        <button
          type="button"
          onClick={handleUpdateProfile}
          disabled={savingProfile}
          className="
            flex-1
            py-3
            rounded-xl
            bg-blue-600
            hover:bg-blue-700
            text-white
            text-sm
            font-semibold
            shadow-sm
            hover:shadow
            transition
            disabled:bg-gray-300
            disabled:cursor-not-allowed
          "
        >
          {savingProfile
            ? "Сохранение..."
            : "Сохранить изменения"
          }
        </button>

      </div>

    </div>

  </div>
)}


    </MainLayout>
    
  );
}