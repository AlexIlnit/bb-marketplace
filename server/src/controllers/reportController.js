import Report from "../models/Report.js";
import Listing from "../models/Listing.js";
import Notification from "../models/Notification.js";

const allowedReasons = [
  "Мошенничество или обман",
  "Неверная информация",
  "Подозрительно низкая цена",
  "Запрещённый товар или услуга",
  "Дубликат объявления",
  "Неприемлемое содержание",
  "Другая причина",
];

// Отправить жалобу
export const createReport = async (req, res) => {
  try {
    const { listingId, reason, details = "" } = req.body;

    if (!listingId || !reason || !allowedReasons.includes(reason)) {
      return res.status(400).json({
        message: "Укажите объявление и корректную причину жалобы",
      });
    }

    if (typeof details !== "string" || details.length > 1000) {
      return res.status(400).json({
        message: "Комментарий не должен превышать 1000 символов",
      });
    }

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    if (String(listing.user) === String(req.user._id)) {
      return res.status(403).json({
        message: "Нельзя пожаловаться на собственное объявление",
      });
    }

    const report = await Report.create({
      listing: listing._id,
      reporter: req.user._id,
      reportedUser: listing.user,
      reason,
      details: details.trim(),
    });

    return res.status(201).json({
      message: "Жалоба успешно отправлена",
      reportId: report._id,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Вы уже отправляли жалобу на это объявление",
      });
    }

    console.error("Ошибка создания жалобы:", error);

    return res.status(500).json({
      message: "Ошибка при отправке жалобы",
    });
  }
};

// Все жалобы для администратора
export const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("listing", "title price images status")
      .populate("reporter", "name email")
      .populate("reportedUser", "name email")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    return res.json(reports);
  } catch (error) {
    console.error("Ошибка загрузки жалоб:", error);

    return res.status(500).json({
      message: "Не удалось загрузить жалобы",
    });
  }
};

// Жалобы текущего пользователя
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      reporter: req.user._id,
    })
      .populate("listing", "title price images status")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    return res.json(reports);
  } catch (error) {
    console.error("Ошибка загрузки собственных жалоб:", error);

    return res.status(500).json({
      message: "Не удалось загрузить ваши жалобы",
    });
  }
};

// Изменить статус и ответить пользователю
export const updateReport = async (req, res) => {
  try {
    const { status, adminComment = "" } = req.body;

    const allowedStatuses = [
      "new",
      "in_review",
      "resolved",
      "rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Некорректный статус жалобы",
      });
    }

    if (
      typeof adminComment !== "string" ||
      adminComment.length > 1000
    ) {
      return res.status(400).json({
        message: "Комментарий не должен превышать 1000 символов",
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: "Жалоба не найдена",
      });
    }

    const previousStatus = report.status;
    const previousComment = report.adminComment || "";
    const newComment = adminComment.trim();

    const hasChanges =
      previousStatus !== status ||
      previousComment !== newComment;

    report.status = status;
    report.adminComment = newComment;
    report.reviewedBy = req.user._id;

    await report.save();

    // Уведомляем пользователя только при фактическом изменении ответа или статуса
    if (hasChanges) {
      let message;

      if (newComment) {
        message = `Администрация ответила на вашу жалобу: ${newComment}`;
      } else if (status === "in_review") {
        message = "Ваша жалоба принята на рассмотрение.";
      } else if (status === "resolved") {
        message = "Ваша жалоба рассмотрена и решена.";
      } else if (status === "rejected") {
        message = "По вашей жалобе принято решение об отказе.";
      } else {
        message = "Статус вашей жалобы изменён.";
      }

      try {
        await Notification.create({
          user: report.reporter,
          message,
          type:
            status === "resolved"
              ? "success"
              : status === "rejected"
                ? "error"
                : "info",
          link: `/profile?tab=reports&report=${report._id}`,
        });
      } catch (notificationError) {
        // Ошибка уведомления не отменяет сохранение ответа на жалобу
        console.error(
          "Не удалось создать уведомление о жалобе:",
          notificationError
        );
      }
    }

    await report.populate([
      { path: "listing", select: "title price images status" },
      { path: "reporter", select: "name email" },
      { path: "reportedUser", select: "name email" },
      { path: "reviewedBy", select: "name" },
    ]);

    return res.json({
      message: "Ответ на жалобу сохранён",
      report,
    });
  } catch (error) {
    console.error("Ошибка обновления жалобы:", error);

    return res.status(500).json({
      message: "Не удалось обновить жалобу",
    });
  }
};

export const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        message: "Жалоба не найдена",
      });
    }

    await Report.findByIdAndDelete(id);

    return res.json({
      message: "Жалоба успешно удалена",
      reportId: id,
    });
  } catch (error) {
    console.error("DELETE REPORT ERROR:", error);

    return res.status(500).json({
      message: "Не удалось удалить жалобу",
    });
  }
};