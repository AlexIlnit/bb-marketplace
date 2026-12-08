
import mongoose from "mongoose";
import ClubPost from "../models/ClubPost.js";
import ClubComment from "../models/ClubComment.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const authorFields = "name avatar role";

// ================= SOCKET.IO =================

const emitClubEvent = (req, event, payload) => {
  const io = req.app.get("io");

  if (!io) {
    console.warn(`Socket.IO недоступен: ${event}`);
    return;
  }

  io.emit(event, payload);
};

// ================= HELPERS =================

const getPostData = (post, userId = null) => {
  const item = post.toObject();

  item.likeCount = item.likes?.length || 0;
  item.commentCount = item.commentCount || 0;

  item.likedByMe = userId
    ? item.likes?.some(
        (id) => id.toString() === userId.toString()
      )
    : false;

  delete item.likes;

  return item;
};

// ================= GET POSTS =================

// GET /api/club/posts

export const getClubPosts = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      30
    );

    const category = String(
      req.query.category || ""
    ).trim().toLowerCase();

    const search = String(
      req.query.search || ""
    ).trim();

    const filter = {
      status: "published",
    };

    if (category && category !== "all") {
      filter.category = category;
    }

    if (search) {
      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        {
          title: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          text: {
            $regex: safeSearch,
            $options: "i",
          },
        },
      ];
    }

    const [posts, total] = await Promise.all([
      ClubPost.find(filter)
        .populate("author", authorFields)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      ClubPost.countDocuments(filter),
    ]);

    const postIds = posts.map((post) => post._id);

    const commentCounts = await ClubComment.aggregate([
      {
        $match: {
          post: { $in: postIds },
          status: "published",
        },
      },
      {
        $group: {
          _id: "$post",
          count: { $sum: 1 },
        },
      },
    ]);

    const commentsMap = new Map(
      commentCounts.map((item) => [
        item._id.toString(),
        item.count,
      ])
    );

    const userId = req.user?._id?.toString();

    const result = posts.map((post) => {
      const item = {
        ...post,
        likeCount: post.likes?.length || 0,
        commentCount:
          commentsMap.get(post._id.toString()) || 0,
        likedByMe: userId
          ? post.likes?.some(
              (id) => id.toString() === userId
            )
          : false,
      };

      delete item.likes;

      return item;
    });

    return res.json({
      posts: result,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("getClubPosts:", error);

    return res.status(500).json({
      message: "Не удалось загрузить публикации",
    });
  }
};

// ================= GET SINGLE POST =================

// GET /api/club/posts/:id

export const getClubPost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    const post = await ClubPost.findOne({
      _id: id,
      status: "published",
    }).populate("author", authorFields);

    if (!post) {
      return res.status(404).json({
        message: "Публикация не найдена",
      });
    }

    const commentCount = await ClubComment.countDocuments({
      post: id,
      status: "published",
    });

    const result = getPostData(post, req.user?._id);

    result.commentCount = commentCount;

    return res.json({ post: result });
  } catch (error) {
    console.error("getClubPost:", error);

    return res.status(500).json({
      message: "Не удалось загрузить публикацию",
    });
  }
};

// ================= CREATE POST =================

// POST /api/club/posts

export const createClubPost = async (req, res) => {
  try {
    const { title, text, category, images } = req.body;

    if (!title?.trim() || !text?.trim()) {
      return res.status(400).json({
        message: "Заполните заголовок и текст публикации",
      });
    }

    if (title.trim().length > 150) {
      return res.status(400).json({
        message: "Заголовок не должен превышать 150 символов",
      });
    }

    if (text.trim().length > 10000) {
      return res.status(400).json({
        message: "Текст не должен превышать 10000 символов",
      });
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        message: "Изображения должны быть переданы массивом",
      });
    }

    if (images?.length > 8) {
      return res.status(400).json({
        message: "Можно добавить не более 8 изображений",
      });
    }

    const post = await ClubPost.create({
      author: req.user._id,
      title: title.trim(),
      text: text.trim(),
      category: String(category || "general")
        .trim()
        .toLowerCase(),
      images: (images || []).filter(
        (image) =>
          typeof image === "string" && image.trim()
      ),
    });

   await post.populate("author", authorFields);

const result = getPostData(post, req.user._id);

if (result.status === "published") {
  emitClubEvent(req, "club:post:created", {
    post: result,
  });
}

if (result.status === "pending") {
  const io = req.app.get("io");

  io?.to("club:moderators").emit("club:post:pending", {
    post: result,
  });
}

return res.status(201).json({
  message:
    result.status === "pending"
      ? "Публикация отправлена на модерацию"
      : "Публикация создана",
  post: result,
});
  } catch (error) {
    console.error("createClubPost:", error);

    return res.status(500).json({
      message: "Не удалось создать публикацию",
    });
  }
};

// ================= DELETE POST =================

// DELETE /api/club/posts/:id

export const deleteClubPost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    const post = await ClubPost.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Публикация не найдена",
      });
    }

    const isOwner =
      post.author.toString() === req.user._id.toString();

    const isModerator = ["admin", "moderator"].includes(
      req.user.role
    );

    if (!isOwner && !isModerator) {
      return res.status(403).json({
        message: "Недостаточно прав для удаления публикации",
      });
    }

    await Promise.all([
      ClubPost.deleteOne({ _id: id }),
      ClubComment.deleteMany({ post: id }),
    ]);

    emitClubEvent(req, "club:post:deleted", {
      postId: id,
      authorId: post.author.toString(),
    });

    return res.json({
      message: "Публикация удалена",
    });
  } catch (error) {
    console.error("deleteClubPost:", error);

    return res.status(500).json({
      message: "Не удалось удалить публикацию",
    });
  }
};

// ================= TOGGLE LIKE =================

// POST /api/club/posts/:id/like

export const toggleClubPostLike = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    const post = await ClubPost.findOne({
      _id: id,
      status: "published",
    });

    if (!post) {
      return res.status(404).json({
        message: "Публикация не найдена",
      });
    }

    const userId = req.user._id;

    const alreadyLiked = post.likes.some(
      (like) => like.toString() === userId.toString()
    );

    if (alreadyLiked) {
      await ClubPost.updateOne(
        { _id: id },
        { $pull: { likes: userId } }
      );
    } else {
      await ClubPost.updateOne(
        { _id: id },
        { $addToSet: { likes: userId } }
      );
    }

    const updated = await ClubPost.findById(id).select("likes");

    const liked = !alreadyLiked;
    const likeCount = updated?.likes.length || 0;

    emitClubEvent(
      req,
      liked
        ? "club:post:liked"
        : "club:post:unliked",
      {
        postId: id,
        userId: userId.toString(),
        likeCount,
      }
    );

    return res.json({
      liked,
      likeCount,
    });
  } catch (error) {
    console.error("toggleClubPostLike:", error);

    return res.status(500).json({
      message: "Не удалось изменить реакцию",
    });
  }
};

// ================= GET COMMENTS =================

// GET /api/club/posts/:id/comments

export const getClubComments = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    const post = await ClubPost.findOne({
      _id: id,
      status: "published",
    });

    if (!post) {
      return res.status(404).json({
        message: "Публикация не найдена",
      });
    }

    const comments = await ClubComment.find({
      post: id,
      status: "published",
    })
      .populate("author", authorFields)
      .sort({ createdAt: 1 });

    return res.json({ comments });
  } catch (error) {
    console.error("getClubComments:", error);

    return res.status(500).json({
      message: "Не удалось загрузить комментарии",
    });
  }
};

// ================= CREATE COMMENT =================

// POST /api/club/posts/:id/comments

export const createClubComment = async (req, res) => {
  try {
    const { id } = req.params;

    const text = String(req.body.text || "").trim();

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    if (!text) {
      return res.status(400).json({
        message: "Введите текст комментария",
      });
    }

    if (text.length > 2000) {
      return res.status(400).json({
        message: "Комментарий не должен превышать 2000 символов",
      });
    }

    const post = await ClubPost.findOne({
      _id: id,
      status: "published",
    });

    if (!post) {
      return res.status(404).json({
        message: "Публикация не найдена",
      });
    }

    const comment = await ClubComment.create({
      post: id,
      author: req.user._id,
      text,
    });

    await comment.populate("author", authorFields);

    emitClubEvent(req, "club:comment:created", {
      postId: id,
      comment,
    });

    return res.status(201).json({
      message: "Комментарий добавлен",
      comment,
    });
  } catch (error) {
    console.error("createClubComment:", error);

    return res.status(500).json({
      message: "Не удалось добавить комментарий",
    });
  }
};

// ================= DELETE COMMENT =================

// DELETE /api/club/comments/:id

export const deleteClubComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID комментария",
      });
    }

    const comment = await ClubComment.findById(id);

    if (!comment) {
      return res.status(404).json({
        message: "Комментарий не найден",
      });
    }

    const isOwner =
      comment.author.toString() === req.user._id.toString();

    const isModerator = ["admin", "moderator"].includes(
      req.user.role
    );

    if (!isOwner && !isModerator) {
      return res.status(403).json({
        message: "Недостаточно прав для удаления комментария",
      });
    }

    await ClubComment.deleteOne({ _id: id });

    emitClubEvent(req, "club:comment:deleted", {
      commentId: id,
      postId: comment.post.toString(),
    });

    return res.json({
      message: "Комментарий удалён",
    });
  } catch (error) {
    console.error("deleteClubComment:", error);

    return res.status(500).json({
      message: "Не удалось удалить комментарий",
    });
  }
};

// ================= MODERATE POST =================

// PATCH /api/club/posts/:id/moderation


export const moderateClubPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    if (!["published", "hidden"].includes(status)) {
      return res.status(400).json({
        message: "Допустимые статусы: published, hidden",
      });
    }

    const post = await ClubPost.findOneAndUpdate(
      {
        _id: id,
        status: {
          $in: ["published", "hidden"],
          $ne: status,
        },
      },
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      }
    ).populate("author", authorFields);

    if (!post) {
      return res.status(404).json({
        message:
          "Публикация не найдена или её статус уже изменён",
      });
    }

    const result = getPostData(post, req.user._id);

    emitClubEvent(
      req,
      status === "published"
        ? "club:post:approved"
        : "club:post:hidden",
      {
        post: result,
        postId: id,
      }
    );

    return res.json({
      message:
        status === "hidden"
          ? "Публикация скрыта"
          : "Публикация опубликована",
      post: result,
    });
  } catch (error) {
    console.error("moderateClubPost:", error);

    return res.status(500).json({
      message: "Не удалось изменить статус публикации",
    });
  }
};

// ================= PENDING POSTS =================

// GET /api/club/moderation

export const getPendingClubPosts = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);

    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      30
    );

    const [posts, total] = await Promise.all([
      ClubPost.find({ status: "pending" })
        .populate("author", authorFields)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      ClubPost.countDocuments({ status: "pending" }),
    ]);

    return res.json({
      posts: posts.map((post) => ({
        ...post,
        likeCount: post.likes?.length || 0,
        commentCount: 0,
        likedByMe: false,
      })),

      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("getPendingClubPosts:", error);

    return res.status(500).json({
      message: "Не удалось загрузить публикации на модерацию",
    });
  }
};

// ================= APPROVE POST =================

// PATCH /api/club/posts/:id/approve

export const approveClubPost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Некорректный ID публикации",
      });
    }

    const post = await ClubPost.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
      },
      {
        $set: { status: "published" },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("author", authorFields);

    if (!post) {
      return res.status(404).json({
        message: "Публикация не найдена или уже обработана",
      });
    }

    const result = getPostData(post, req.user._id);

    emitClubEvent(req, "club:post:approved", {
      post: result,
      postId: id,
    });

    return res.json({
      message: "Публикация одобрена и опубликована",
      post: result,
    });
  } catch (error) {
    console.error("approveClubPost:", error);

    return res.status(500).json({
      message: "Не удалось одобрить публикацию",
    });
  }
};
