
import { useCallback, useEffect, useState } from "react";
import { Send } from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import RatingModal from "../../components/rating/RatingModal";

import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import DealBar from "./DealBar";
import CancelDealModal from "./CancelDealModal";

import useChatMessages from "./hooks/useChatMessages";
import useChatDeal from "./hooks/useChatDeal";

import { getId, isSupportChat } from "./chatConstants";

import { markConversationAsRead } from "../../api/chatApi";

export default function ChatRoom({
  chatId,
  otherUserId,
  onBack,
  conversation,
}) {
  const user = useAuthStore((state) => state.user);
  const userId = getId(user);

  const [showRating, setShowRating] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [chatClosed, setChatClosed] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);

  const isSupportConversation = isSupportChat(conversation);

  const isSupportOperator =
    user?.role === "admin" || user?.isSupport === true;

  const otherUser =
    conversation?.members?.find(
      (member) => getId(member) !== userId
    ) ||
    conversation?.otherUser ||
    null;

  const resolvedOtherUserId =
    getId(otherUserId) || getId(otherUser);

    // Отмечаем сообщения прочитанными при открытии диалога
useEffect(() => {
  if (!chatId) return;

  let cancelled = false;

  const markAsRead = async () => {
    try {
      await markConversationAsRead(chatId);

      if (!cancelled) {
        window.dispatchEvent(
          new CustomEvent("conversationRead", {
            detail: { conversationId: chatId },
          })
        );
      }
    } catch (error) {
      console.error(
        "Не удалось отметить сообщения прочитанными:",
        error
      );
    }
  };

  markAsRead();

  return () => {
    cancelled = true;
  };
}, [chatId]);

  // Сброс состояния при переключении диалога
  useEffect(() => {
    setChatClosed(false);
    setShowRating(false);
    setShowCancelModal(false);
  }, [chatId]);

  const handleChatClosed = useCallback(() => {
    setChatClosed(true);
  }, []);

  // Сначала загружаем сделку
  const {
    deal,
    isSeller,
    isBuyer,
    isDealClosed,
    alreadyRated,
    handleRequestCompletion,
    handleConfirmDeal,
    handleCancelDeal,
    markRated,
  } = useChatDeal({
    chatId,
    conversation,
    userId,
  });

  // Затем подключаем сообщения с учётом статуса сделки
  const {
    messages,
    text,
    setText,
    loading,
    sending,
    typing,
    handleTyping,
    handleSendMessage,
  } = useChatMessages({
    chatId,
  userId,
  otherUserId: resolvedOtherUserId,
  isDealClosed,
  chatClosed,
  onChatClosed: handleChatClosed,
  selectedImages,
  onImagesChange: setSelectedImages,
  });

  const handleCancel = async (reason, comment) => {
    try {
      await handleCancelDeal(reason, comment);
      setShowCancelModal(false);
    } catch (error) {
      console.error("Ошибка отмены сделки:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось отменить сделку"
      );
    }
  };

  const handleRatingSubmit = async () => {
  markRated();

  // Обновляем данные пользователя с сервера,
  // включая среднюю оценку и количество отзывов.
  await useAuthStore.getState().refreshUser();

  setShowRating(false);
};

  if (!chatId) {
    return (
      <div className="
        h-full flex flex-col items-center justify-center
        text-gray-400 bg-gray-50
      ">
        <div className="
          w-16 h-16 rounded-full bg-white
          flex items-center justify-center
          shadow-sm mb-4
        ">
          <Send size={26} className="text-gray-300" />
        </div>

        <p className="text-sm font-medium text-gray-500">
          Выберите диалог
        </p>

        <p className="text-xs text-gray-400 mt-1">
          Здесь появятся ваши сообщения
        </p>
      </div>
    );
  }

  return (
    <div className="
      relative flex flex-col h-full min-h-0
      max-h-full w-full min-w-0 flex-1
      overflow-hidden bg-[#f6f7f8]
    ">
      <ChatHeader
        chatId={chatId}
        conversation={conversation}
        otherUser={otherUser}
        isSupportConversation={isSupportConversation}
        isSupportOperator={isSupportOperator}
        onBack={onBack}
      />

      {deal && !conversation?.isAdminChat && (
        <DealBar
          deal={deal}
          isSeller={isSeller}
          isBuyer={isBuyer}
          alreadyRated={alreadyRated}
          onRequestCompletion={handleRequestCompletion}
          onConfirmDeal={handleConfirmDeal}
          onCancel={() => setShowCancelModal(true)}
          onRate={() => setShowRating(true)}
        />
      )}

      <ChatMessages
        messages={messages}
        loading={loading}
        typing={typing}
        userId={userId}
      />

      <ChatInput
  text={text}
  setText={setText}
  sending={sending}
  isDealClosed={isDealClosed}
  chatClosed={chatClosed}
  deal={deal}
  onTyping={handleTyping}
  onSend={handleSendMessage}
  selectedImages={selectedImages}
  onImagesChange={setSelectedImages}
/>

      {showRating && (
        <RatingModal
          dealId={deal?._id}
          chatId={chatId}
          onClose={() => setShowRating(false)}
          onSuccess={handleRatingSubmit}
        />
      )}

      {showCancelModal && (
        <CancelDealModal
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleCancel}
        />
      )}
    </div>
  );
}
