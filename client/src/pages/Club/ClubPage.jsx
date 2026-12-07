
import { useEffect, useState, useRef } from "react";
import { NavLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import MainLayout from "../../layouts/MainLayout";
import useClubStore from "../../store/clubStore";
import { useAuthStore } from "../../store/authStore";

import ClubPostCard from "./components/ClubPostCard";
import LoadingCard from "./components/LoadingCard";

import {
  CLUB_CATEGORIES,
  MAX_IMAGES,
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
} from "./utils/clubHelpers";

import {
  Plus,
  Search,
  ChevronRight,
  X,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { uploadImage } from "../../api/uploadApi";
import CreatePostModal from "./components/CreatePostModal";
import CommentsModal from "./components/CommentsModal";
import ModerationPanel from "./components/ModerationPanel";
import ClubHero from "./components/ClubHero";
import ClubStats from "./components/ClubStats";
import ClubSidebar from "./components/ClubSidebar";

// Категории должны соответствовать значениям category в MongoDB
const categories = CLUB_CATEGORIES;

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
const totalPosts = (pagination?.total ?? 0).toLocaleString("ru-RU");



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
const [authWarning, setAuthWarning] = useState("");
const requireAuth = () => {
  if (!user) {
    setAuthWarning(
      "Чтобы создавать темы и оставлять комментарии, необходимо войти или зарегистрироваться."
    );
    return false;
  }

  setAuthWarning("");
  return true;
};

const previewUrlsRef = useRef(new Set());

const createPreviewUrl = (file) => {
  const url = URL.createObjectURL(file);
  previewUrlsRef.current.add(url);
  return url;
};

const revokePreviewUrl = (url) => {
  if (!url || !previewUrlsRef.current.has(url)) return;

  URL.revokeObjectURL(url);
  previewUrlsRef.current.delete(url);
};

const openCreateModal = () => {
  if (!requireAuth()) return;

  setActionError("");
  setShowCreateModal(true);
};

useEffect(() => {
  return () => {
    previewUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    previewUrlsRef.current.clear();
  };
}, []);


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
      preview: createPreviewUrl(file),
    })),
  ]);

  e.target.value = "";
};

// Удаление фотографии
const handleRemoveImage = (id) => {
  setSelectedImages((prev) => {
    const image = prev.find((item) => item.id === id);

    if (image?.preview) {
      revokePreviewUrl(image.preview);
    }

    return prev.filter((item) => item.id !== id);
  });
};

// Очистка выбранных фотографий
const clearSelectedImages = () => {
  selectedImages.forEach((image) => {
    revokePreviewUrl(image.preview);
  });

  setSelectedImages([]);
  setUploadProgress(0);
};

  // Создание публикации
  const handleCreatePost = async (e) => {
  e.preventDefault();

  if (!requireAuth()) return;

   if (creating) return;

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

  const closeComments = () => {
  setShowCommentsModal(false);
  setSelectedPost(null);
  setActionError("");
};
  // Добавление комментария
  const handleCreateComment = async (e) => {
    e.preventDefault();

    if (!requireAuth()) return;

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

    setActionError("");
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
        {authWarning && (
  <div className="fixed bottom-6 left-1/2 z-120 w-[calc(100%-32px)] max-w-lg -translate-x-1/2">
    <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-white p-4 shadow-2xl">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <AlertCircle size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-bold text-slate-900">
          Требуется авторизация
        </p>

        <p className="mt-1 text-sm leading-5 text-slate-600">
          {authWarning}
        </p>

        <NavLink
          to="/login"
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          Войти или зарегистрироваться
          <ChevronRight size={16} />
        </NavLink>
      </div>

      <button
        type="button"
        onClick={() => setAuthWarning("")}
        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        aria-label="Закрыть предупреждение"
      >
        <X size={19} />
      </button>
    </div>
  </div>
)}
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          {/* HERO */}
          <ClubHero />

          {/* STATS */}
         <ClubStats totalPosts={totalPosts} />

          {/* MODERATION PANEL */}
{isModerator && (
  <ModerationPanel
    posts={pendingPosts}
    pagination={moderationPagination}
    loading={moderationLoading}
    error={moderationError}
    message={moderationMessage}
    actionError={moderationActionError}
    processingPost={processingPost}
    onRefresh={handleRefreshModeration}
    onApprove={(post) => handleApprovePost(post._id)}
    onDelete={(post) => handleDeletePendingPost(post._id)}
    onLoadMore={() =>
      fetchPendingPosts({
        page: moderationPagination.page + 1,
        limit: moderationPagination.limit,
        append: true,
      })
    }
    onClearActionError={() => setModerationActionError("")}
  />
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
                  onClick={openCreateModal}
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
                  {posts.map((post) => (
  <ClubPostCard
    key={post._id}
    post={post}
    isModerator={isModerator}
    processing={processingPost === post._id}
    onLike={handleLike}
    onComments={openComments}
    onDelete={handleDeletePublishedPost}
  />
))}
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
                      onClick={openCreateModal}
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
            <ClubSidebar
  totalPosts={totalPosts}
  onCreatePost={openCreateModal}
/>
          </div>
        </div>
      </main>

      {/* CREATE POST MODAL */}
      <CreatePostModal
  open={showCreateModal}
  onClose={resetCreateModal}
  onSubmit={handleCreatePost}
  form={postForm}
  setForm={setPostForm}
  images={selectedImages}
  onSelectImages={handleSelectImages}
  onRemoveImage={handleRemoveImage}
  creating={creating}
  uploading={uploadingImages}
  uploadProgress={uploadProgress}
  error={actionError}
/>

      {/* COMMENTS MODAL */}
<CommentsModal
  open={showCommentsModal}
  post={selectedPost}
  comments={comments}
  isModerator={isModerator}
  user={user}
  loading={loadingComments}
  sending={sendingComment}
  processingComment={processingComment}
  commentText={commentText}
  setCommentText={setCommentText}
  actionError={actionError}
  onClose={closeComments}
  onSubmit={handleCreateComment}
  onDeleteComment={handleDeleteComment}
  onRequireAuth={requireAuth}
/>
    </MainLayout>
  );
}
