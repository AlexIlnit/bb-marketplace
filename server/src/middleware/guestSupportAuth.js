
import jwt from "jsonwebtoken";
import Conversation from "../models/Conversation.js";

export const guestSupportAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";

    if (!token) {
      return res.status(401).json({
        message: "Нет токена гостевого обращения",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      decoded.type !== "guest_support" ||
      !decoded.conversationId ||
      !decoded.visitorId
    ) {
      return res.status(401).json({
        message: "Недействительный токен гостевого обращения",
      });
    }

    const conversation = await Conversation.findById(
      decoded.conversationId
    );

    if (
  !conversation ||
  conversation.listing != null ||
  String(conversation.visitorId || "") !==
    String(decoded.visitorId || "")
) {
      return res.status(404).json({
        message: "Гостевое обращение не найдено",
      });
    }

    req.guestSupport = {
      conversation,
      conversationId: String(conversation._id),
      visitorId: decoded.visitorId,
      visitorName: conversation.visitorName,
      visitorEmail: conversation.visitorEmail,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Ссылка доступа к обращению недействительна или устарела",
    });
  }
};
