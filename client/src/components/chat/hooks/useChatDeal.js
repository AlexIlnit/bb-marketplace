
import { useEffect, useState } from "react";
import {
  getDeal,
  requestCompletion,
  confirmDeal,
  cancelDeal,
} from "../../../api/dealApi";
import { getId, isClosedDeal } from "../chatConstants";

export default function useChatDeal({
  chatId,
  conversation,
  userId,
}) {
  const [deal, setDeal] = useState(null);
  const [loadingDeal, setLoadingDeal] = useState(false);

  const sellerId = getId(deal?.seller);
  const buyerId = getId(deal?.buyer);

  const isSeller = Boolean(userId && sellerId === userId);
  const isBuyer = Boolean(userId && buyerId === userId);

  const isDealClosed = isClosedDeal(deal);

  const alreadyRated = isSeller
    ? Boolean(deal?.sellerRated)
    : isBuyer
      ? Boolean(deal?.buyerRated)
      : false;

  // Получение сделки
  useEffect(() => {
    let cancelled = false;

    const loadDeal = async () => {
      setDeal(null);

      if (
        !chatId ||
        conversation?.isAdminChat ||
        conversation?.isSupportChat ||
        conversation?.isSupport ||
        !conversation?.listing
      ) {
        setLoadingDeal(false);
        return;
      }

      try {
        setLoadingDeal(true);

        const data = await getDeal(chatId);

        if (!cancelled) {
          setDeal(data || null);
        }
      } catch (error) {
        if (!cancelled) {
          console.log(
            "Сделка не найдена:",
            chatId,
            error?.response?.data || error
          );

          setDeal(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingDeal(false);
        }
      }
    };

    loadDeal();

    return () => {
      cancelled = true;
    };
  }, [
    chatId,
    conversation?.isAdminChat,
    conversation?.isSupportChat,
    conversation?.isSupport,
    conversation?.listing?._id,
  ]);

  const handleRequestCompletion = async () => {
    try {
      const data = await requestCompletion(chatId);
      setDeal(data);
    } catch (error) {
      console.error("Ошибка завершения сделки:", error);
      alert(
        error?.response?.data?.message ||
          "Не удалось отправить запрос на завершение сделки"
      );
    }
  };

  const handleConfirmDeal = async () => {
    try {
      const data = await confirmDeal(chatId);
      setDeal(data);
    } catch (error) {
      console.error("Ошибка подтверждения сделки:", error);
      alert(
        error?.response?.data?.message ||
          "Не удалось подтвердить сделку"
      );
    }
  };

  const handleCancelDeal = async (reason, comment) => {
    const { data } = await cancelDeal(chatId, {
      reason,
      comment,
    });

    setDeal(data);
    return data;
  };

  const markRated = () => {
    setDeal((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        buyerRated: isBuyer ? true : prev.buyerRated,
        sellerRated: isSeller ? true : prev.sellerRated,
      };
    });
  };

  return {
    deal,
    setDeal,
    loadingDeal,
    isSeller,
    isBuyer,
    isDealClosed,
    alreadyRated,
    handleRequestCompletion,
    handleConfirmDeal,
    handleCancelDeal,
    markRated,
  };
}
