
import { create } from "zustand";
import api from "../api/axios";
import { useAuthStore } from "./authStore";

const matchesClubFilters = (post, filters = {}) => {
  if (!post) return false;

  const category = filters.category || "all";
  const search = (filters.search || "").trim().toLowerCase();

  if (category !== "all" && post.category !== category) {
    return false;
  }

  if (search) {
    const text = `${post.title || ""} ${post.text || ""}`.toLowerCase();

    if (!text.includes(search)) {
      return false;
    }
  }

  return true;
};

const getId = (value) => value?.toString();

const useClubStore = create((set, get) => ({
  posts: [],
  pendingPosts: [],
  currentPost: null,
  comments: [],

  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
    hasMore: false,
  },

  moderationPagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
    hasMore: false,
  },

  activeFilters: {
    category: "all",
    search: "",
  },

  processedCommentDeletes: [],

  loading: false,
  loadingMore: false,
  error: null,

  moderationLoading: false,
  moderationError: null,

  // ==========================================
  // SOCKET.IO: обработка событий клуба
  // ==========================================

  handleSocketEvent: (event, payload = {}) => {
    const currentUserId = getId(
      useAuthStore.getState().user?._id
    );

    set((state) => {
      switch (event) {
        // Новая публикация ожидает модерации
case "club:post:pending": {
  const post = payload.post;

  if (!post?._id) return state;

  const exists = state.pendingPosts.some(
    (item) => item._id === post._id
  );

  const nextTotal = exists
    ? state.moderationPagination.total
    : state.moderationPagination.total + 1;

  return {
    pendingPosts: exists
      ? state.pendingPosts.map((item) =>
          item._id === post._id ? post : item
        )
      : [post, ...state.pendingPosts],

    moderationPagination: {
      ...state.moderationPagination,
      total: nextTotal,
      pages: Math.ceil(
        nextTotal / state.moderationPagination.limit
      ),
    },
  };
}
        // Новая опубликованная публикация
        case "club:post:created": {
          const post = payload.post;

          if (!post?._id) return state;

          const exists = state.posts.some(
            (item) => item._id === post._id
          );

          if (exists) return state;

          if (!matchesClubFilters(post, state.activeFilters)) {
            return state;
          }

          return {
            posts: [post, ...state.posts],

            pagination: {
              ...state.pagination,
              total: state.pagination.total + 1,
            },
          };
        }

        // Одобрение публикации
        case "club:post:approved": {
          const post = payload.post;

          if (!post?._id) return state;

          const wasPending = state.pendingPosts.some(
            (item) => item._id === post._id
          );

          const alreadyPublished = state.posts.some(
            (item) => item._id === post._id
          );

          const shouldShow = matchesClubFilters(
            post,
            state.activeFilters
          );

          return {
            pendingPosts: state.pendingPosts.filter(
              (item) => item._id !== post._id
            ),

            posts: shouldShow
              ? [
                  post,
                  ...state.posts.filter(
                    (item) => item._id !== post._id
                  ),
                ]
              : state.posts,

            moderationPagination: {
              ...state.moderationPagination,
              total: wasPending
                ? Math.max(
                    0,
                    state.moderationPagination.total - 1
                  )
                : state.moderationPagination.total,
            },

            pagination: {
              ...state.pagination,
              total:
                !alreadyPublished && shouldShow
                  ? state.pagination.total + 1
                  : state.pagination.total,
            },
          };
        }

        // Скрытие или удаление публикации
        case "club:post:hidden":
        case "club:post:deleted": {
          const postId = payload.postId;

          if (!postId) return state;

          const existed = state.posts.some(
            (item) => item._id === postId
          );

          const wasPending = state.pendingPosts.some(
            (item) => item._id === postId
          );

          const currentPostDeleted =
            state.currentPost?._id === postId;

          return {
            posts: state.posts.filter(
              (item) => item._id !== postId
            ),

            pendingPosts: state.pendingPosts.filter(
              (item) => item._id !== postId
            ),

            currentPost: currentPostDeleted
              ? null
              : state.currentPost,

            comments: currentPostDeleted
              ? []
              : state.comments,

            pagination: {
              ...state.pagination,
              total: existed
                ? Math.max(0, state.pagination.total - 1)
                : state.pagination.total,
            },

            moderationPagination: {
              ...state.moderationPagination,
              total: wasPending
                ? Math.max(
                    0,
                    state.moderationPagination.total - 1
                  )
                : state.moderationPagination.total,
            },
          };
        }

        // Лайки
        case "club:post:liked":
        case "club:post:unliked": {
          const { postId, userId, likeCount } = payload;

          if (!postId) return state;

          const isLiked = event === "club:post:liked";

          const updatePost = (post) => {
            if (post._id !== postId) return post;

            return {
              ...post,
              likeCount,
              likedByMe:
                getId(userId) === currentUserId
                  ? isLiked
                  : post.likedByMe,
            };
          };

          return {
            posts: state.posts.map(updatePost),

            currentPost: state.currentPost
              ? updatePost(state.currentPost)
              : null,
          };
        }

        // Новый комментарий
        case "club:comment:created": {
          const { postId, comment } = payload;

          if (!comment?._id || !postId) return state;

          const alreadyExists = state.comments.some(
            (item) => item._id === comment._id
          );

          return {
            comments: alreadyExists
              ? state.comments
              : [...state.comments, comment],

            posts: state.posts.map((post) =>
              post._id === postId
                ? {
                    ...post,
                    commentCount:
                      (post.commentCount || 0) +
                      (alreadyExists ? 0 : 1),
                  }
                : post
            ),

            currentPost:
              state.currentPost?._id === postId
                ? {
                    ...state.currentPost,
                    commentCount:
                      (state.currentPost.commentCount || 0) +
                      (alreadyExists ? 0 : 1),
                  }
                : state.currentPost,
          };
        }

        // Удаление комментария
        case "club:comment:deleted": {
          const { commentId, postId } = payload;

          if (!commentId || !postId) return state;

          const alreadyProcessed =
            state.processedCommentDeletes.includes(commentId);

          if (alreadyProcessed) return state;

          return {
            comments: state.comments.filter(
              (item) => item._id !== commentId
            ),

            processedCommentDeletes: [
              ...state.processedCommentDeletes.slice(-99),
              commentId,
            ],

            posts: state.posts.map((post) =>
              post._id === postId
                ? {
                    ...post,
                    commentCount: Math.max(
                      0,
                      (post.commentCount || 0) - 1
                    ),
                  }
                : post
            ),

            currentPost:
              state.currentPost?._id === postId
                ? {
                    ...state.currentPost,
                    commentCount: Math.max(
                      0,
                      (state.currentPost.commentCount || 0) - 1
                    ),
                  }
                : state.currentPost,
          };
        }

        default:
          return state;
      }
    });
  },

  // ==========================================
  // ПУБЛИКАЦИИ
  // ==========================================

  fetchPosts: async ({
    page = 1,
    limit = 10,
    category = "all",
    search = "",
    append = false,
  } = {}) => {
    set({
      ...(append
        ? { loadingMore: true }
        : { loading: true }),

      error: null,

      activeFilters: {
        category,
        search,
      },
    });

    try {
      const response = await api.get("/club/posts", {
        params: {
          page,
          limit,
          category,
          search,
        },
      });

      const data = response.data;

      set((state) => ({
        posts: append
          ? [
              ...state.posts,
              ...(data.posts || []).filter(
                (post) =>
                  !state.posts.some(
                    (existing) => existing._id === post._id
                  )
              ),
            ]
          : data.posts || [],

        pagination: data.pagination || state.pagination,

        loading: false,
        loadingMore: false,
      }));

      return data;
    } catch (error) {
      set({
        loading: false,
        loadingMore: false,
        error:
          error.response?.data?.message ||
          "Не удалось загрузить публикации",
      });

      return null;
    }
  },

  loadMore: async (filters = {}) => {
    const { pagination, loadingMore, activeFilters } = get();

    if (loadingMore || !pagination.hasMore) return;

    return get().fetchPosts({
      ...activeFilters,
      ...filters,
      page: pagination.page + 1,
      limit: pagination.limit,
      append: true,
    });
  },

  createPost: async (postData) => {
    try {
      const response = await api.post("/club/posts", postData);
      const post = response.data.post;

      if (!post) {
        throw new Error(
          "Сервер не вернул созданную публикацию"
        );
      }

      set((state) => {
        if (post.status === "published") {
          const exists = state.posts.some(
            (item) => item._id === post._id
          );

          const shouldShow = matchesClubFilters(
            post,
            state.activeFilters
          );

          return {
            posts:
              shouldShow && !exists
                ? [post, ...state.posts]
                : state.posts,

            pagination: {
              ...state.pagination,
              total:
                shouldShow && !exists
                  ? state.pagination.total + 1
                  : state.pagination.total,
            },
          };
        }

        const exists = state.pendingPosts.some(
          (item) => item._id === post._id
        );

        return {
          pendingPosts: exists
            ? state.pendingPosts
            : [post, ...state.pendingPosts],

          moderationPagination: {
            ...state.moderationPagination,
            total: exists
              ? state.moderationPagination.total
              : state.moderationPagination.total + 1,
          },
        };
      });

      return post;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Не удалось создать публикацию"
      );
    }
  },

  // ==========================================
  // МОДЕРАЦИЯ
  // ==========================================

  fetchPendingPosts: async ({
    page = 1,
    limit = 10,
    append = false,
  } = {}) => {
    set({
      moderationLoading: true,
      moderationError: null,
    });

    try {
      const response = await api.get("/club/moderation", {
        params: { page, limit },
      });

      const data = response.data;

      set((state) => ({
        pendingPosts: append
          ? [
              ...state.pendingPosts,
              ...(data.posts || []).filter(
                (post) =>
                  !state.pendingPosts.some(
                    (item) => item._id === post._id
                  )
              ),
            ]
          : data.posts || [],

        moderationPagination:
          data.pagination || state.moderationPagination,

        moderationLoading: false,
        moderationError: null,
      }));

      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Не удалось загрузить очередь модерации";

      set({
        moderationLoading: false,
        moderationError: message,
      });

      throw new Error(message);
    }
  },

  approvePendingPost: async (id) => {
    try {
      const response = await api.patch(
        `/club/posts/${id}/approve`
      );

      const approvedPost = response.data.post;

      if (!approvedPost) {
        throw new Error(
          "Сервер не вернул одобренную публикацию"
        );
      }

      set((state) => {
        const wasPending = state.pendingPosts.some(
          (post) => post._id === id
        );

        const alreadyPublished = state.posts.some(
          (post) => post._id === id
        );

        const shouldShow = matchesClubFilters(
          approvedPost,
          state.activeFilters
        );

        return {
          pendingPosts: state.pendingPosts.filter(
            (post) => post._id !== id
          ),

          posts: shouldShow
            ? [
                approvedPost,
                ...state.posts.filter(
                  (post) => post._id !== id
                ),
              ]
            : state.posts,

          moderationPagination: {
            ...state.moderationPagination,
            total: wasPending
              ? Math.max(
                  0,
                  state.moderationPagination.total - 1
                )
              : state.moderationPagination.total,
          },

          pagination: {
            ...state.pagination,
            total:
              !alreadyPublished && shouldShow
                ? state.pagination.total + 1
                : state.pagination.total,
          },
        };
      });

      return approvedPost;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Не удалось одобрить публикацию"
      );
    }
  },

  deletePendingPost: async (id) => {
    try {
      await api.delete(`/club/moderation/${id}`);

      set((state) => ({
        pendingPosts: state.pendingPosts.filter(
          (post) => post._id !== id
        ),

        moderationPagination: {
          ...state.moderationPagination,
          total: Math.max(
            0,
            state.moderationPagination.total - 1
          ),
        },
      }));

      return true;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Не удалось удалить публикацию"
      );
    }
  },

  // ==========================================
  // ОТДЕЛЬНАЯ ПУБЛИКАЦИЯ
  // ==========================================

  fetchPost: async (id) => {
    try {
      const response = await api.get(`/club/posts/${id}`);

      set({
        currentPost: response.data.post,
      });

      return response.data.post;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось загрузить публикацию"
      );
    }
  },

  // ==========================================
  // ЛАЙКИ
  // ==========================================

  toggleLike: async (id) => {
    const state = get();

    const post =
      state.posts.find((item) => item._id === id) ||
      (state.currentPost?._id === id
        ? state.currentPost
        : null);

    if (!post) return;

    const previousLiked = Boolean(post.likedByMe);
    const previousCount = post.likeCount || 0;

    const updatePost = (item) =>
      item._id === id
        ? {
            ...item,
            likedByMe: !previousLiked,
            likeCount: Math.max(
              0,
              previousCount + (previousLiked ? -1 : 1)
            ),
          }
        : item;

    set((state) => ({
      posts: state.posts.map(updatePost),

      currentPost:
        state.currentPost?._id === id
          ? updatePost(state.currentPost)
          : state.currentPost,
    }));

    try {
      const response = await api.post(
        `/club/posts/${id}/like`
      );

      set((state) => ({
        posts: state.posts.map((item) =>
          item._id === id
            ? {
                ...item,
                likedByMe: response.data.liked,
                likeCount: response.data.likeCount,
              }
            : item
        ),

        currentPost:
          state.currentPost?._id === id
            ? {
                ...state.currentPost,
                likedByMe: response.data.liked,
                likeCount: response.data.likeCount,
              }
            : state.currentPost,
      }));

      return response.data;
    } catch (error) {
      set((state) => ({
        posts: state.posts.map((item) =>
          item._id === id
            ? {
                ...item,
                likedByMe: previousLiked,
                likeCount: previousCount,
              }
            : item
        ),

        currentPost:
          state.currentPost?._id === id
            ? {
                ...state.currentPost,
                likedByMe: previousLiked,
                likeCount: previousCount,
              }
            : state.currentPost,
      }));

      throw new Error(
        error.response?.data?.message ||
          "Не удалось изменить реакцию"
      );
    }
  },

  // ==========================================
  // КОММЕНТАРИИ
  // ==========================================

  fetchComments: async (postId) => {
    try {
      const response = await api.get(
        `/club/posts/${postId}/comments`
      );

      set({
        comments: response.data.comments || [],
        processedCommentDeletes: [],
      });

      return response.data.comments;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось загрузить комментарии"
      );
    }
  },

  createComment: async (postId, text) => {
    try {
      const response = await api.post(
        `/club/posts/${postId}/comments`,
        { text }
      );

      const comment = response.data.comment;

      set((state) => {
        const exists = state.comments.some(
          (item) => item._id === comment._id
        );

        if (exists) return state;

        return {
          comments: [...state.comments, comment],

          posts: state.posts.map((post) =>
            post._id === postId
              ? {
                  ...post,
                  commentCount:
                    (post.commentCount || 0) + 1,
                }
              : post
          ),

          currentPost:
            state.currentPost?._id === postId
              ? {
                  ...state.currentPost,
                  commentCount:
                    (state.currentPost.commentCount || 0) + 1,
                }
              : state.currentPost,
        };
      });

      return comment;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось добавить комментарий"
      );
    }
  },

  deleteComment: async (commentId, postId) => {
    try {
      await api.delete(`/club/comments/${commentId}`);

      set((state) => {
        if (
          state.processedCommentDeletes.includes(commentId)
        ) {
          return state;
        }

        return {
          comments: state.comments.filter(
            (comment) => comment._id !== commentId
          ),

          processedCommentDeletes: [
            ...state.processedCommentDeletes.slice(-99),
            commentId,
          ],

          posts: state.posts.map((post) =>
            post._id === postId
              ? {
                  ...post,
                  commentCount: Math.max(
                    0,
                    (post.commentCount || 0) - 1
                  ),
                }
              : post
          ),

          currentPost:
            state.currentPost?._id === postId
              ? {
                  ...state.currentPost,
                  commentCount: Math.max(
                    0,
                    (state.currentPost.commentCount || 0) - 1
                  ),
                }
              : state.currentPost,
        };
      });

      return true;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось удалить комментарий"
      );
    }
  },

  // ==========================================
  // УДАЛЕНИЕ ПУБЛИКАЦИИ
  // ==========================================

  deletePost: async (id) => {
    try {
      await api.delete(`/club/posts/${id}`);

      set((state) => {
        const existed = state.posts.some(
          (post) => post._id === id
        );

        return {
          posts: state.posts.filter(
            (post) => post._id !== id
          ),

          currentPost:
            state.currentPost?._id === id
              ? null
              : state.currentPost,

          comments:
            state.currentPost?._id === id
              ? []
              : state.comments,

          pagination: {
            ...state.pagination,
            total: existed
              ? Math.max(0, state.pagination.total - 1)
              : state.pagination.total,
          },
        };
      });

      return true;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось удалить публикацию"
      );
    }
  },

  // ==========================================
  // СБРОС СОСТОЯНИЯ
  // ==========================================

  resetClub: () =>
    set({
      posts: [],
      pendingPosts: [],
      currentPost: null,
      comments: [],

      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
        hasMore: false,
      },

      moderationPagination: {
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
        hasMore: false,
      },

      activeFilters: {
        category: "all",
        search: "",
      },

      processedCommentDeletes: [],

      loading: false,
      loadingMore: false,
      error: null,

      moderationLoading: false,
      moderationError: null,
    }),
}));

export default useClubStore;
