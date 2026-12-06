
import { create } from "zustand";
import api from "../api/axios";

const useClubStore = create((set, get) => ({
  posts: [],
  pendingPosts: [],
moderationPagination: {
  page: 1,
  limit: 10,
  total: 0,
  pages: 0,
  hasMore: false,
},
moderationLoading: false,
moderationError: null,
  currentPost: null,
  comments: [],
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
    hasMore: false,
  },

  loading: false,
  loadingMore: false,
  error: null,

  // Загрузка публикаций
  fetchPosts: async ({
    page = 1,
    limit = 10,
    category = "all",
    search = "",
    append = false,
  } = {}) => {
    set({
      ...(append ? { loadingMore: true } : { loading: true }),
      error: null,
    });

    try {
      const response = await api.get("/club/posts", {
        params: { page, limit, category, search },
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

  // Следующая страница
  loadMore: async (filters = {}) => {
    const { pagination, loadingMore } = get();

    if (loadingMore || !pagination.hasMore) return;

    return get().fetchPosts({
      ...filters,
      page: pagination.page + 1,
      limit: pagination.limit,
      append: true,
    });
  },

  // Создание публикации
  // Создание публикации — она ожидает модерации
createPost: async (postData) => {
  try {
    const response = await api.post("/club/posts", postData);
    const post = response.data.post;

    // Не добавляем pending-публикацию в публичную ленту
    if (post.status === "published") {
      set((state) => ({
        posts: [post, ...state.posts],
        pagination: {
          ...state.pagination,
          total: state.pagination.total + 1,
        },
      }));
    }

    return post;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        "Не удалось создать публикацию"
    );
  }
},

// Загрузка публикаций, ожидающих модерации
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


// Одобрение публикации
approvePendingPost: async (id) => {
  try {
    const response = await api.patch(
      `/club/posts/${id}/approve`
    );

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

    return response.data.post;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        "Не удалось одобрить публикацию"
    );
  }
},

// Удаление публикации из очереди модерации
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
        "Не удалось удалить публикацию"
    );
  }
},

  // Получение одной публикации
  fetchPost: async (id) => {
    try {
      const response = await api.get(`/club/posts/${id}`);

      set({ currentPost: response.data.post });

      return response.data.post;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось загрузить публикацию"
      );
    }
  },

  // Лайк
  toggleLike: async (id) => {
    const post = get().posts.find((item) => item._id === id);

    if (!post) return;

    const previousLiked = Boolean(post.likedByMe);
    const previousCount = post.likeCount || 0;

    // Оптимистичное обновление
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
      const response = await api.post(`/club/posts/${id}/like`);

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
      // Откат при ошибке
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

  // Получение комментариев
  fetchComments: async (postId) => {
    try {
      const response = await api.get(
        `/club/posts/${postId}/comments`
      );

      set({ comments: response.data.comments || [] });

      return response.data.comments;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось загрузить комментарии"
      );
    }
  },

  // Добавление комментария
  createComment: async (postId, text) => {
    try {
      const response = await api.post(
        `/club/posts/${postId}/comments`,
        { text }
      );

      set((state) => ({
        comments: [...state.comments, response.data.comment],
        posts: state.posts.map((post) =>
          post._id === postId
            ? {
                ...post,
                commentCount: (post.commentCount || 0) + 1,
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
      }));

      return response.data.comment;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось добавить комментарий"
      );
    }
  },

  // Удаление комментария
deleteComment: async (commentId, postId) => {
  try {
    await api.delete(`/club/comments/${commentId}`);

    set((state) => ({
      comments: state.comments.filter(
        (comment) => comment._id !== commentId
      ),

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
    }));

    return true;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        "Не удалось удалить комментарий"
    );
  }
},

  // Удаление публикации
  deletePost: async (id) => {
    try {
      await api.delete(`/club/posts/${id}`);

      set((state) => ({
        posts: state.posts.filter((post) => post._id !== id),
        currentPost:
          state.currentPost?._id === id
            ? null
            : state.currentPost,
        pagination: {
          ...state.pagination,
          total: Math.max(0, state.pagination.total - 1),
        },
      }));

      return true;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Не удалось удалить публикацию"
      );
    }
  },

  resetClub: () =>
    set({
      posts: [],
      pendingPosts: [],
moderationPagination: {
  page: 1,
  limit: 10,
  total: 0,
  pages: 0,
  hasMore: false,
},
moderationLoading: false,
moderationError: null,
      currentPost: null,
      comments: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
        hasMore: false,
      },
      error: null,
    }),
}));

export default useClubStore;
