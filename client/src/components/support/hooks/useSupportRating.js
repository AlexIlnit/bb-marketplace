
import { useCallback, useState } from "react";

import {
  rateSupportConversation,
  rateGuestSupportConversation,
} from "../../../api/chatApi";

export default function useSupportRating({
  user,
  conversation,
  guestToken,
  setConversation,
}) {
  const [selectedRating, setSelectedRating] = useState(null);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSent, setRatingSent] = useState(false);
  const [ratingSkipped, setRatingSkipped] = useState(false);
  const [ratingSending, setRatingSending] = useState(false);

  const handleRating = useCallback(async () => {
    if (
      !conversation?._id ||
      !selectedRating ||
      ratingSending ||
      ratingSent
    ) {
      return;
    }

    try {
      setRatingSending(true);

      const comment = ratingComment.trim();
      let response;

      if (!user?._id) {
        const token =
          localStorage.getItem("bb-support-guest-token") ||
          guestToken;

        if (!token) {
          alert(
            "Не удалось восстановить гостевой доступ. Обновите страницу."
          );
          return;
        }

        response = await rateGuestSupportConversation(
          token,
          selectedRating,
          comment
        );
      } else {
        response = await rateSupportConversation(
          conversation._id,
          selectedRating,
          comment
        );
      }

      const updatedConversation = {
        ...conversation,
        supportRating: selectedRating,
        supportRatingComment: comment,
        supportRatedAt:
          response?.data?.conversation?.supportRatedAt ||
          new Date().toISOString(),
      };

      setConversation(updatedConversation);
      setRatingSent(true);
      setRatingSkipped(false);

      if (!user?._id) {
        localStorage.setItem(
          "bb-support-guest-conversation",
          JSON.stringify(updatedConversation)
        );
      }
    } catch (error) {
      console.error("Ошибка отправки оценки:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось отправить отзыв."
      );
    } finally {
      setRatingSending(false);
    }
  }, [
    conversation,
    guestToken,
    ratingComment,
    ratingSending,
    ratingSent,
    selectedRating,
    setConversation,
    user?._id,
  ]);

  const handleSkipRating = useCallback(() => {
    setRatingSkipped(true);
    setRatingSent(true);
  }, []);

  const resetRating = useCallback(() => {
    setSelectedRating(null);
    setRatingComment("");
    setRatingSent(false);
    setRatingSkipped(false);
    setRatingSending(false);
  }, []);

  return {
    selectedRating,
    setSelectedRating,
    ratingComment,
    setRatingComment,
    ratingSent,
    setRatingSent,
    ratingSkipped,
    setRatingSkipped,
    ratingSending,
    handleRating,
    handleSkipRating,
    resetRating,
  };
}
