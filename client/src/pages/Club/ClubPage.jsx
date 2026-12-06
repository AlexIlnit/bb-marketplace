
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import MainLayout from "../../layouts/MainLayout";
import useClubStore from "../../store/clubStore";
import { useAuthStore } from "../../store/authStore";

import {
  UsersRound,
  MessageCircle,
  Heart,
  Plus,
  Search,
  Clock,
  Car,
  Home,
  Smartphone,
  ShoppingBag,
  MapPin,
  Sparkles,
  ThumbsUp,
  MessageSquare,
  ChevronRight,
  Flame,
  X,
  Send,
  Loader2,
  Image as ImageIcon,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
Check,
Trash2,
} from "lucide-react";
import { uploadImage } from "../../api/uploadApi";

// Категории должны соответствовать значениям category в MongoDB
const categories = [
  {
    name: "Все обсуждения",
    value: "all",
    icon: UsersRound,
    color: "text-blue-500",
  },
  {
    name: "Авто",
    value: "auto",
    icon: Car,
    color: "text-cyan-500",
  },
  {
    name: "Недвижимость",
    value: "real-estate",
    icon: Home,
    color: "text-emerald-500",
  },
  {
    name: "Технологии",
    value: "technology",
    icon: Smartphone,
    color: "text-violet-500",
  },
  {
    name: "Покупки",
    value: "shopping",
    icon: ShoppingBag,
    color: "text-amber-500",
  },
//   {
//     name: "Жизнь в Беларуси",
//     value: "belarus",
//     icon: MapPin,
//     color: "text-rose-500",
//   },
];

const categoryLabels = Object.fromEntries(
  categories.map((item) => [item.value, item.name])
);

const getInitials = (name = "Участник") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const formatDate = (date) => {
  if (!date) return "";

  const created = new Date(date);

  if (Number.isNaN(created.getTime())) return "";

  const diff = Math.max(0, Date.now() - created.getTime());

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Только что";
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days < 7) return `${days} дн. назад`;

  return created.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
};

const getAuthorName = (author) => {
  if (!author) return "Участник ZEO";

  if (typeof author === "string") return "Участник ZEO";

  return author.name || author.username || "Участник ZEO";
};

function Avatar({ author }) {
  const name = getAuthorName(author);
  const avatar = typeof author === "object" ? author?.avatar : null;

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-sm font-black text-blue-700">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-slate-200" />
        <div className="space-y-2">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="h-2 w-36 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mb-3 h-4 w-24 rounded bg-slate-100" />
      <div className="mb-3 h-5 w-3/4 rounded bg-slate-200" />
      <div className="h-3 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
    </div>
  );
}

export default function Club() {
  const {
  posts,
  pagination,
  loading,
  loadingMore,
  error,
  comments,

  pendingPosts,
  moderationPagination,
  moderationLoading,
  moderationError,

  fetchPosts,
  loadMore,
  createPost,
  toggleLike,
  fetchComments,
  createComment,
  deletePost,
  deleteComment,

  fetchPendingPosts,
  approvePendingPost,
  deletePendingPost,
  
} = useClubStore();

const user = useAuthStore((state) => state.user);

const isModerator = ["admin", "moderator"].includes(user?.role);

  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  const [selectedPost, setSelectedPost] = useState(null);

  const [postForm, setPostForm] = useState({
    title: "",
    text: "",
    category: "general",
  });

  const [commentText, setCommentText] = useState("");
  const [creating, setCreating] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  const [actionError, setActionError] = useState("");

  const [selectedImages, setSelectedImages] = useState([]);
const [uploadingImages, setUploadingImages] = useState(false);
const [uploadProgress, setUploadProgress] = useState(0);

const [processingPost, setProcessingPost] = useState(null);
const [moderationMessage, setModerationMessage] = useState("");
const [moderationActionError, setModerationActionError] = useState("");
const [processingComment, setProcessingComment] = useState(null);

const MAX_IMAGES = 8;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

  // Загрузка и фильтрация публикаций
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPosts({
        page: 1,
        limit: 10,
        category: activeCategory,
        search: search.trim(),
      });
    }, search ? 350 : 0);

    return () => clearTimeout(timer);
  }, [activeCategory, search, fetchPosts]);

  // Загрузка очереди модерации для администратора и модератора
useEffect(() => {
  if (isModerator) {
    fetchPendingPosts({ page: 1, limit: 10 });
  }
}, [isModerator, fetchPendingPosts]);

  // Выбор категории
  const selectCategory = (value) => {
    setActiveCategory(value);
  };

  // Загрузка следующих публикаций
  const handleLoadMore = () => {
    loadMore({
      category: activeCategory,
      search: search.trim(),
    });
  };

  // Лайк
  const handleLike = async (post) => {
    try {
      setActionError("");
      await toggleLike(post._id);
    } catch (error) {
      setActionError(error.message);
    }
  };

  // Выбор фотографий
const handleSelectImages = (e) => {
  const files = Array.from(e.target.files || []);

  if (!files.length) return;

  setActionError("");

  const availableSlots = MAX_IMAGES - selectedImages.length;

  if (availableSlots <= 0) {
    setActionError(`Можно добавить не более ${MAX_IMAGES} фотографий`);
    e.target.value = "";
    return;
  }

  const validFiles = [];

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setActionError("Поддерживаются только JPG, PNG и WebP");
      continue;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setActionError(
        `Файл "${file.name}" превышает допустимый размер 10 МБ`
      );
      continue;
    }

    validFiles.push(file);
  }

  const remainingFiles = validFiles.slice(0, availableSlots);

  if (validFiles.length > availableSlots) {
    setActionError(`Можно добавить не более ${MAX_IMAGES} фотографий`);
  }

  setSelectedImages((prev) => [
    ...prev,
    ...remainingFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
    })),
  ]);

  e.target.value = "";
};

// Удаление фотографии
const handleRemoveImage = (id) => {
  setSelectedImages((prev) => {
    const image = prev.find((item) => item.id === id);

    if (image?.preview) {
      URL.revokeObjectURL(image.preview);
    }

    return prev.filter((item) => item.id !== id);
  });
};

// Очистка выбранных фотографий
const clearSelectedImages = () => {
  selectedImages.forEach((image) => {
    URL.revokeObjectURL(image.preview);
  });

  setSelectedImages([]);
  setUploadProgress(0);
};

  // Создание публикации
  const handleCreatePost = async (e) => {
  e.preventDefault();

  if (!postForm.title.trim() || !postForm.text.trim()) {
    setActionError("Заполни заголовок и текст публикации");
    return;
  }

  if (selectedImages.length > MAX_IMAGES) {
    setActionError(`Можно добавить не более ${MAX_IMAGES} фотографий`);
    return;
  }

  try {
    setCreating(true);
    setActionError("");
    setUploadingImages(selectedImages.length > 0);
    setUploadProgress(0);

    const imageUrls = [];

    // Загружаем фотографии по очереди
    for (let i = 0; i < selectedImages.length; i++) {
      const file = selectedImages[i].file;

      const response = await uploadImage(file, "club");

      const imageUrl = response?.data?.url;

      if (!imageUrl) {
        throw new Error(`Не удалось загрузить фотографию ${i + 1}`);
      }

      imageUrls.push(imageUrl);

      setUploadProgress(
        Math.round(((i + 1) / selectedImages.length) * 100)
      );
    }

    await createPost({
      title: postForm.title.trim(),
      text: postForm.text.trim(),
      category: postForm.category,
      images: imageUrls,
    });

    setPostForm({
      title: "",
      text: "",
      category: "general",
    });

    clearSelectedImages();
    setShowCreateModal(false);
  } catch (error) {
    setActionError(
      error.response?.data?.message ||
      error.message ||
      "Не удалось создать публикацию"
    );
  } finally {
    setCreating(false);
    setUploadingImages(false);
  }
};

  // Открытие комментариев
  const openComments = async (post) => {
    setSelectedPost(post);
    setShowCommentsModal(true);
    setCommentText("");
    setActionError("");
    setLoadingComments(true);

    try {
      await fetchComments(post._id);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setLoadingComments(false);
    }
  };

  // Добавление комментария
  const handleCreateComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || !selectedPost) return;

    try {
      setSendingComment(true);
      setActionError("");

      await createComment(selectedPost._id, commentText.trim());

      setCommentText("");
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSendingComment(false);
    }
  };

  const resetCreateModal = () => {
  if (creating) return;

  clearSelectedImages();
  setShowCreateModal(false);
  setActionError("");
};
// Одобрение публикации
const handleApprovePost = async (postId) => {
  try {
    setProcessingPost(postId);
    setModerationMessage("");
    setModerationActionError("");

    await approvePendingPost(postId);

    // Обновляем публичную ленту с учётом активных фильтров
    await fetchPosts({
      page: 1,
      limit: 10,
      category: activeCategory,
      search: search.trim(),
    });

    setModerationMessage("Публикация успешно одобрена.");
  } catch (error) {
    setModerationActionError(
      error.message || "Не удалось одобрить публикацию"
    );
  } finally {
    setProcessingPost(null);
  }
};

// Удаление публикации из очереди
const handleDeletePendingPost = async (postId) => {
  const confirmed = window.confirm(
    "Удалить эту публикацию без возможности восстановления?"
  );

  if (!confirmed) return;

  try {
    setProcessingPost(postId);
    setModerationMessage("");
    setModerationActionError("");

    await deletePendingPost(postId);

    setModerationMessage("Публикация удалена.");
  } catch (error) {
    setModerationActionError(
      error.message || "Не удалось удалить публикацию"
    );
  } finally {
    setProcessingPost(null);
  }
};

// Обновление очереди
const handleRefreshModeration = () => {
  fetchPendingPosts({
    page: 1,
    limit: 10,
  });
};

// Удаление опубликованной темы модератором
const handleDeletePublishedPost = async (post) => {
  const confirmed = window.confirm(
    `Удалить тему «${post.title}» вместе со всеми комментариями?`
  );

  if (!confirmed) return;

  try {
    setProcessingPost(post._id);
    setActionError("");

    await deletePost(post._id);

    if (selectedPost?._id === post._id) {
      setShowCommentsModal(false);
      setSelectedPost(null);
    }

    setModerationMessage("Тема и её комментарии удалены.");
  } catch (error) {
    setActionError(error.message);
  } finally {
    setProcessingPost(null);
  }
};

// Удаление комментария модератором
const handleDeleteComment = async (comment) => {
  const confirmed = window.confirm(
    "Удалить этот комментарий?"
  );

  if (!confirmed || !selectedPost) return;

  try {
    setProcessingComment(comment._id);
    setActionError("");

    await deleteComment(comment._id, selectedPost._id);
  } catch (error) {
    setActionError(error.message);
  } finally {
    setProcessingComment(null);
  }
};

  return (
    <MainLayout>
      <Helmet>
        <title>Клуб ZEO — территория общения</title>
        <meta
          name="description"
          content="Клуб ZEO — общайся, делись опытом, задавай вопросы и находи единомышленников. Сообщество пользователей Беларуси."
        />
        <meta property="og:title" content="Клуб ZEO — территория общения" />
        <meta
          property="og:description"
          content="Обсуждения, советы, интересные идеи и общение в сообществе ZEO."
        />
        <link rel="canonical" href="https://zeo.by/club" />
      </Helmet>

      <main className="min-h-screen bg-slate-50 pb-20">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          {/* HERO */}
          <section className="relative mb-8 overflow-hidden rounded-[28px] bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] p-6 text-white shadow-xl sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />

            <div className="relative z-10 max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100">
                <Sparkles size={16} />
                Сообщество ZEO
              </div>

              <h1 className="mb-4 text-3xl font-black tracking-tight sm:text-5xl">
                Клуб ZEO —
                <br />
                <span className="text-cyan-300">
                  территория общения
                </span>
              </h1>

              <p className="mb-7 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                Общайся, делись опытом, задавай вопросы и находи
                единомышленников. Здесь каждый может поделиться
                своей историей.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() =>
                    document.getElementById("club-posts")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#142e61] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <MessageCircle size={18} />
                  Смотреть обсуждения
                </button>

                <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white">
                  <UsersRound size={18} />
                  Сообщество Беларуси
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-8 right-10 hidden opacity-20 lg:block">
              <UsersRound size={190} strokeWidth={0.8} />
            </div>
          </section>

          {/* STATS */}
          <section className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[
              {
                label: "Публикации",
                value: pagination.total.toLocaleString("ru-RU"),
                icon: MessageCircle,
              },
              {
                label: "Обсуждения",
                value: "Открыты для всех",
                icon: UsersRound,
              },
              {
                label: "Новые идеи",
                value: "Каждый день",
                icon: Sparkles,
              },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={20} />
                </div>
                <div className="text-xl font-black text-slate-900">
                  {value}
                </div>
                <div className="mt-1 text-xs text-slate-500">{label}</div>
              </div>
            ))}
          </section>

                    {/* MODERATION PANEL */}
          {isModerator && (
            <section className="mb-8 overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
              {/* Заголовок панели */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-linear-to-r from-[#101d3b] to-[#1764d8] px-5 py-4 text-white sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <ShieldCheck size={22} />
                  </div>

                  <div>
                    <h2 className="font-black">
                      Модерация клуба
                    </h2>
                    <p className="mt-0.5 text-xs text-blue-100">
                      Проверка новых публикаций участников
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold">
                    Ожидают: {moderationPagination.total}
                  </span>

                  <button
                    type="button"
                    onClick={handleRefreshModeration}
                    disabled={moderationLoading}
                    title="Обновить очередь"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={17}
                      className={
                        moderationLoading ? "animate-spin" : ""
                      }
                    />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                {/* Сообщения */}
                {moderationMessage && (
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    {moderationMessage}
                  </div>
                )}

                {moderationActionError && (
                  <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    <AlertCircle size={17} />
                    <span>{moderationActionError}</span>

                    <button
                      type="button"
                      onClick={() => setModerationActionError("")}
                      className="ml-auto"
                    >
                      <X size={17} />
                    </button>
                  </div>
                )}

                {/* Загрузка */}
                {moderationLoading && pendingPosts.length === 0 && (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                    <Loader2 size={20} className="animate-spin" />
                    Загружаем очередь модерации...
                  </div>
                )}

                {/* Ошибка загрузки */}
                {!moderationLoading && moderationError && (
                  <div className="rounded-xl bg-rose-50 p-5 text-center">
                    <p className="text-sm text-rose-700">
                      {moderationError}
                    </p>

                    <button
                      type="button"
                      onClick={handleRefreshModeration}
                      className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white"
                    >
                      Повторить
                    </button>
                  </div>
                )}

                {/* Пустая очередь */}
                {!moderationLoading &&
                  !moderationError &&
                  pendingPosts.length === 0 && (
                    <div className="py-10 text-center">
                      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                        <Check size={28} />
                      </div>

                      <h3 className="font-bold text-slate-800">
                        Очередь пуста
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Все публикации проверены. Новых материалов пока нет.
                      </p>
                    </div>
                  )}

                {/* Список ожидающих публикаций */}
                {pendingPosts.length > 0 && (
                  <div className="space-y-4">
                    {pendingPosts.map((post) => {
                      const busy = processingPost === post._id;

                      return (
                        <article
                          key={post._id}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                        >
                          <div className="p-4 sm:p-5">
                            {/* Автор и дата */}
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <Avatar author={post.author} />

                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold text-slate-900">
                                    {getAuthorName(post.author)}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-400">
                                    {formatDate(post.createdAt)}
                                  </p>
                                </div>
                              </div>

                              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                                Ожидает проверки
                              </span>
                            </div>

                            {/* Категория */}
                            <div className="mb-2">
                              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                {categoryLabels[post.category] ||
                                  post.category ||
                                  "Общее"}
                              </span>
                            </div>

                            {/* Заголовок и текст */}
                            <h3 className="mb-2 text-base font-black text-slate-900">
                              {post.title}
                            </h3>

                            <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-600">
                              {post.text}
                            </p>

                            {/* Фотографии */}
                            {post.images?.length > 0 && (
                              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {post.images.slice(0, 8).map((image, index) => (
                                  <a
                                    key={`${image}-${index}`}
                                    href={image}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="overflow-hidden rounded-xl bg-slate-200"
                                  >
                                    <img
                                      src={image}
                                      alt={`Фото публикации ${index + 1}`}
                                      loading="lazy"
                                      className="aspect-square w-full object-cover transition hover:scale-105"
                                    />
                                  </a>
                                ))}
                              </div>
                            )}

                            {/* Действия */}
                            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeletePendingPost(post._id)
                                }
                                disabled={busy}
                                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={16} />
                                )}
                                Удалить
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleApprovePost(post._id)
                                }
                                disabled={busy}
                                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Check size={17} />
                                )}
                                Одобрить
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}

                    {/* Следующая страница очереди */}
                    {moderationPagination.hasMore && (
                      <div className="pt-2 text-center">
                        <button
                          type="button"
                          disabled={moderationLoading}
                          onClick={() =>
                            fetchPendingPosts({
                              page: moderationPagination.page + 1,
                              limit: moderationPagination.limit,
                              append: true,
                            })
                          }
                          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
                        >
                          {moderationLoading
                            ? "Загружаем..."
                            : "Показать ещё"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_300px]">

            {/* POSTS */}
            <section id="club-posts" className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">
                    Обсуждения
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Интересные темы от участников ZEO
                  </p>
                </div>

                <button
                  onClick={() => {
                    setActionError("");
                    setShowCreateModal(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#142e61] to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5"
                >
                  <Plus size={18} />
                  Создать тему
                </button>
              </div>

              {/* SEARCH */}
              <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <Search size={19} className="shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Поиск по обсуждениям..."
                  className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-slate-400 transition hover:text-slate-700"
                    aria-label="Очистить поиск"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              {/* CATEGORIES */}
              <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
                {categories.map(({ name, value, icon: Icon, color }) => (
                  <button
                    key={value}
                    onClick={() => selectCategory(value)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      activeCategory === value
                        ? "border-blue-600 bg-blue-600 text-white shadow-md"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    <Icon
                      size={17}
                      className={
                        activeCategory === value ? "text-white" : color
                      }
                    />
                    {name}
                  </button>
                ))}
              </div>

              {/* ACTION ERROR */}
              {actionError && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertCircle size={18} className="shrink-0" />
                  <span>{actionError}</span>
                  <button
                    onClick={() => setActionError("")}
                    className="ml-auto"
                    aria-label="Закрыть сообщение"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* LOADING */}
              {loading && posts.length === 0 && (
                <div className="space-y-4">
                  {[1, 2, 3].map((item) => (
                    <LoadingCard key={item} />
                  ))}
                </div>
              )}

              {/* GLOBAL ERROR */}
              {!loading && error && posts.length === 0 && (
                <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
                  <AlertCircle
                    size={35}
                    className="mx-auto mb-3 text-rose-400"
                  />
                  <p className="font-bold text-slate-800">
                    Не удалось загрузить обсуждения
                  </p>
                  <p className="mt-2 text-sm text-slate-500">{error}</p>
                  <button
                    onClick={() =>
                      fetchPosts({
                        page: 1,
                        limit: 10,
                        category: activeCategory,
                        search,
                      })
                    }
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
                  >
                    <RefreshCw size={16} />
                    Повторить
                  </button>
                </div>
              )}

              {/* POST LIST */}
              {!loading && posts.length > 0 && (
                <div className="space-y-4">
                  {posts.map((post) => {
                    const authorName = getAuthorName(post.author);
                    const categoryName =
                      categoryLabels[post.category] ||
                      post.category ||
                      "Общее";

                    const liked = Boolean(post.likedByMe);

                    return (
                      <article
                        key={post._id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6"
                      >
                        {/* AUTHOR */}
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar author={post.author} />

                            <div className="min-w-0">
                              <div className="truncate font-bold text-slate-900">
                                {authorName}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                <Clock size={12} />
                                <span>{formatDate(post.createdAt)}</span>
                                {post.author?.role === "admin" && (
                                  <>
                                    <span>·</span>
                                    <span className="font-semibold text-blue-600">
                                      Администратор
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {(post.likeCount || 0) >= 20 && (
                            <span className="flex shrink-0 items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600">
                              <Flame size={14} />
                              Популярное
                            </span>
                          )}
                        {isModerator && (
  <button
    type="button"
    onClick={() => handleDeletePublishedPost(post)}
    disabled={processingPost === post._id}
    title="Удалить тему"
    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
  >
    {processingPost === post._id ? (
      <Loader2 size={17} className="animate-spin" />
    ) : (
      <Trash2 size={17} />
    )}
  </button>
)}
                        </div>



                        {/* CATEGORY */}
                        <div className="mb-3">
                          <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                            {categoryName}
                          </span>
                        </div>

                        {/* TITLE */}
                        <h3 className="mb-2 text-lg font-bold leading-snug text-slate-900">
                          {post.title}
                        </h3>

                        {/* TEXT */}
                        <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-500">
                          {post.text}
                        </p>

                        {/* IMAGES */}
                        {post.images?.length > 0 && (
                          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {post.images.slice(0, 8).map((image, index) => (
                              <a
                                key={`${image}-${index}`}
                                href={image}
                                target="_blank"
                                rel="noreferrer"
                                className="overflow-hidden rounded-xl bg-slate-100"
                              >
                                <img
                                  src={image}
                                  alt={`Изображение публикации ${index + 1}`}
                                  loading="lazy"
                                  className="aspect-square h-full w-full object-cover transition duration-300 hover:scale-105"
                                />
                              </a>
                            ))}
                          </div>
                        )}

                        {/* ACTIONS */}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <div className="flex items-center gap-5">
                            <button
                              onClick={() => handleLike(post)}
                              className={`flex items-center gap-2 text-sm font-semibold transition ${
                                liked
                                  ? "text-rose-500"
                                  : "text-slate-500 hover:text-rose-500"
                              }`}
                              aria-label="Поставить лайк"
                            >
                              <Heart
                                size={19}
                                fill={liked ? "currentColor" : "none"}
                              />
                              {post.likeCount || 0}
                            </button>

                            <button
                              onClick={() => openComments(post)}
                              className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                            >
                              <MessageCircle size={19} />
                              {post.commentCount || 0}
                            </button>
                          </div>

                          <button
                            onClick={() => openComments(post)}
                            className="flex items-center gap-1 text-sm font-bold text-blue-600 transition hover:text-blue-800"
                          >
                            Читать обсуждение
                            <ChevronRight size={17} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* EMPTY */}
              {!loading && !error && posts.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Search
                    className="mx-auto mb-3 text-slate-300"
                    size={35}
                  />

                  <p className="font-bold text-slate-700">
                    {search
                      ? "Ничего не найдено"
                      : activeCategory !== "all"
                        ? "В этой категории пока нет обсуждений"
                        : "Пока нет публикаций"}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {search
                      ? "Попробуй изменить поисковый запрос."
                      : "Стань первым участником, создавшим тему!"}
                  </p>

                  {!search && (
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      <Plus size={17} />
                      Создать первую тему
                    </button>
                  )}
                </div>
              )}

              {/* PAGINATION */}
              {posts.length > 0 && pagination.hasMore && (
                <div className="mt-7 text-center">
                  <button
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Загружаем...
                      </>
                    ) : (
                      <>
                        Показать ещё
                        <ChevronRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {loading && posts.length > 0 && (
                <div className="mt-4 text-center text-sm text-slate-400">
                  <Loader2
                    size={18}
                    className="mr-2 inline animate-spin"
                  />
                  Обновляем публикации...
                </div>
              )}
            </section>

            {/* SIDEBAR */}
            <aside className="space-y-5">

              {/* CREATE POST */}
              <div className="rounded-2xl bg-linear-to-br from-[#101d3b] to-[#1764d8] p-5 text-white shadow-lg">
                <Sparkles className="mb-3 text-cyan-300" size={25} />

                <h3 className="mb-2 text-lg font-black">
                  Есть чем поделиться?
                </h3>

                <p className="mb-4 text-sm leading-6 text-blue-100">
                  Твой опыт может помочь другим участникам сообщества.
                </p>

                <button
                  onClick={() => setShowCreateModal(true)}
                  className="w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#142e61] transition hover:bg-blue-50"
                >
                  Поделиться идеей
                </button>
              </div>

              {/* CLUB INFO */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <UsersRound className="text-blue-600" size={20} />
                  <h3 className="font-black text-slate-900">
                    Сообщество ZEO
                  </h3>
                </div>

                <p className="text-sm leading-6 text-slate-500">
                  Здесь можно задавать вопросы, делиться опытом,
                  обсуждать покупки, автомобили, недвижимость,
                  технологии.
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                  <span className="text-slate-500">
                    Публикаций в клубе
                  </span>
                  <span className="font-black text-slate-900">
                    {pagination.total.toLocaleString("ru-RU")}
                  </span>
                </div>
              </div>

              {/* RULES */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <ThumbsUp className="text-emerald-500" size={20} />
                  <h3 className="font-black text-slate-900">
                    Правила клуба
                  </h3>
                </div>

                <ul className="space-y-3 text-sm leading-5 text-slate-500">
                  <li>• Уважай других участников.</li>
                  <li>• Делись полезной и достоверной информацией.</li>
                  <li>• Не размещай спам и мошеннические предложения.</li>
                  <li>• Соблюдай правила ZEO.</li>
                </ul>
              </div>

              {/* NAVIGATION */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 font-black text-slate-900">
                  Другие разделы ZEO
                </h3>

                <div className="space-y-3 text-sm">
                  <NavLink
                    to="/trust"
                    className="flex items-center justify-between text-slate-600 transition hover:text-blue-600"
                  >
                    Доверие и безопасность
                    <ChevronRight size={16} />
                  </NavLink>

                  <NavLink
                    to="/"
                    className="flex items-center justify-between text-slate-600 transition hover:text-blue-600"
                  >
                    Доска объявлений
                    <ChevronRight size={16} />
                  </NavLink>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* CREATE POST MODAL */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) resetCreateModal();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Создать публикацию
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Поделись своей идеей с сообществом
                </p>
              </div>

              <button
                onClick={resetCreateModal}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Закрыть"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-5 p-5 sm:p-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Заголовок
                </label>

                <input
                  type="text"
                  maxLength={150}
                  required
                  value={postForm.title}
                  onChange={(e) =>
                    setPostForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="О чём хочешь рассказать?"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />

                <div className="mt-1 text-right text-xs text-slate-400">
                  {postForm.title.length}/150
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Категория
                </label>

                <select
                  value={postForm.category}
                  onChange={(e) =>
                    setPostForm((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500"
                >
                  <option value="general">Общее</option>
                  {categories
                    .filter((category) => category.value !== "all")
                    .map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                      >
                        {category.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Текст публикации
                </label>

                <textarea
                  required
                  maxLength={10000}
                  rows={6}
                  value={postForm.text}
                  onChange={(e) =>
                    setPostForm((prev) => ({
                      ...prev,
                      text: e.target.value,
                    }))
                  }
                  placeholder="Расскажи подробнее..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />

                <div className="mt-1 text-right text-xs text-slate-400">
                  {postForm.text.length}/10000
                </div>
              </div>

              {/* ФОТОГРАФИИ */}
<div>
  <div className="mb-2 flex items-center justify-between">
    <label className="text-sm font-bold text-slate-700">
      Фотографии
    </label>

    <span className="text-xs font-medium text-slate-400">
      {selectedImages.length}/{MAX_IMAGES}
    </span>
  </div>

  <label
    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
      selectedImages.length >= MAX_IMAGES
        ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-50"
        : "border-blue-200 bg-blue-50/50 hover:border-blue-400 hover:bg-blue-50"
    }`}
  >
    <ImageIcon size={28} className="mb-2 text-blue-500" />

    <span className="text-sm font-bold text-slate-700">
      Добавить фотографии
    </span>

    <span className="mt-1 text-xs text-slate-400">
      JPG, PNG или WebP · до 10 МБ на файл
    </span>

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      multiple
      disabled={
        selectedImages.length >= MAX_IMAGES ||
        creating
      }
      onChange={handleSelectImages}
      className="hidden"
    />
  </label>

  {selectedImages.length > 0 && (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {selectedImages.map((image, index) => (
        <div
          key={image.id}
          className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"
        >
          <img
            src={image.preview}
            alt={`Предпросмотр ${index + 1}`}
            className="h-full w-full object-cover"
          />

          <button
            type="button"
            onClick={() => handleRemoveImage(image.id)}
            disabled={creating}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/70 text-white transition hover:bg-rose-600 disabled:opacity-50"
            aria-label="Удалить фотографию"
          >
            <X size={16} />
          </button>

          <div className="absolute inset-x-0 bottom-0 truncate bg-slate-950/60 px-2 py-1 text-xs text-white">
            {image.file.name}
          </div>
        </div>
      ))}
    </div>
  )}

  {uploadingImages && (
    <div className="mt-4">
      <div className="mb-2 flex justify-between text-xs font-semibold text-blue-700">
        <span>Загружаем фотографии...</span>
        <span>{uploadProgress}%</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-blue-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${uploadProgress}%` }}
        />
      </div>
    </div>
  )}
</div>

              {actionError && (
                <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                  {actionError}
                </div>
              )}

              <button
                type="submit"
                disabled={creating || uploadingImages}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#142e61] to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? (
  <>
    <Loader2 size={18} className="animate-spin" />
    {uploadingImages ? "Загружаем фотографии..." : "Публикуем..."}
  </>
) : (
  <>
    <Plus size={18} />
    Опубликовать тему
  </>
)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* COMMENTS MODAL */}
      {showCommentsModal && selectedPost && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowCommentsModal(false);
              setSelectedPost(null);
              setActionError("");
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div className="min-w-0 pr-3">
                <h2 className="font-black text-slate-900">
                  Обсуждение
                </h2>
                <p className="mt-1 truncate text-sm text-slate-500">
                  {selectedPost.title}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowCommentsModal(false);
                  setSelectedPost(null);
                  setActionError("");
                }}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100"
                aria-label="Закрыть"
              >
                <X size={21} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-3">
                  <Avatar author={selectedPost.author} />
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {getAuthorName(selectedPost.author)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {formatDate(selectedPost.createdAt)}
                    </div>
                  </div>
                </div>

                <h3 className="mb-2 font-bold text-slate-900">
                  {selectedPost.title}
                </h3>

                <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-600">
                  {selectedPost.text}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-blue-600" />
                <h3 className="font-black text-slate-900">
                  Комментарии ({comments.length})
                </h3>
              </div>

              {loadingComments ? (
                <div className="py-8 text-center text-sm text-slate-400">
                  <Loader2
                    size={22}
                    className="mx-auto mb-2 animate-spin"
                  />
                  Загружаем комментарии...
                </div>
              ) : comments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
                  <MessageCircle
                    size={30}
                    className="mx-auto mb-2 text-slate-300"
                  />
                  <p className="text-sm font-semibold text-slate-600">
                    Пока нет комментариев
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Будь первым, кто ответит!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div
                      key={comment._id}
                      className="flex items-start gap-3"
                    >
                      <Avatar author={comment.author} />

                      <div className="min-w-0 flex-1 rounded-2xl bg-slate-50 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
  <span className="text-sm font-bold text-slate-800">
    {getAuthorName(comment.author)}
  </span>

  <div className="flex items-center gap-2">
    <span className="text-xs text-slate-400">
      {formatDate(comment.createdAt)}
    </span>

    {isModerator && (
      <button
        type="button"
        onClick={() => handleDeleteComment(comment)}
        disabled={processingComment === comment._id}
        title="Удалить комментарий"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
      >
        {processingComment === comment._id ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <Trash2 size={15} />
        )}
      </button>
    )}
  </div>
</div>

                        <p className="mt-2 whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-600">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {actionError && (
                <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                  {actionError}
                </div>
              )}
            </div>

            <form
              onSubmit={handleCreateComment}
              className="flex items-end gap-3 border-t border-slate-100 p-4 sm:p-5"
            >
              <textarea
                rows={2}
                maxLength={2000}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Напиши комментарий..."
                className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500"
              />

              <button
                type="submit"
                disabled={sendingComment || !commentText.trim()}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Отправить комментарий"
              >
                {sendingComment ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
