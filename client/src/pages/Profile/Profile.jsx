import { Helmet } from "react-helmet-async";

import { useState } from "react";
import {
  ShieldCheck,
  CalendarDays,
  AlertTriangle,
  X,
} from "lucide-react";

import MainLayout from "../../layouts/MainLayout";
import useProfile from "../../hooks/profile/useProfile";

import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileTabs from "../../components/profile/ProfileTabs";
import ProfileBlockedNotice from "../../components/profile/ProfileBlockedNotice";
import ListingsTab from "../../components/profile/ListingsTab";
import RatingsTab from "../../components/profile/RatingsTab";
import ReportsTab from "../../components/profile/ReportsTab";

import DeleteListingModal from "../../components/profile/modals/DeleteListingModal";
import AvatarModal from "../../components/profile/modals/AvatarModal";
import ProfileSettingsModal from "../../components/profile/modals/ProfileSettingsModal";

export default function Profile() {
  const profile = useProfile();

  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);

  const {
    user,
    isStaff,
    isModerator,
    isBlocked,

    listings,
    loading,
    deleteItem,
    setDeleteItem,
    promotingListingId,
    changingPriceListingId,
    promotionCost,

    activeTab,
    setActiveTab,

    ratings,
    replyRatingId,
    setReplyRatingId,
    replyText,
    setReplyText,
    replyLoading,

    reports,
    reportsLoading,
    reportsError,
    loadMyReports,

    profileModal,
    setProfileModal,
    savingProfile,
    profileError,
    profileMessage,
    profileForm,
    setProfileForm,

    avatarModal,
    setAvatarModal,
    imagePreview,
    imageFile,
    uploading,

    handleLogout,
    handleContactAdmin,
    handlePromote,
    handleChangePrice,
    handleDelete,
    handleReplyToRating,
    handleAvatarChange,
    handleAvatarUpload,
    handleCloseAvatar,
    handleUpdateProfile,
    withdrawingConsent,
    handleWithdrawConsent,
    handleRestoreConsent,
  } = profile;

  if (loading) {
    return (
      <MainLayout>
        <div className="p-10 text-center text-slate-500">
          Загрузка профиля...
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Helmet>
        <title>{`Профиль | ${user?.name || "Пользователь"}`}</title>
        <meta
          name="description"
          content={`Профиль пользователя ${user?.name || ""} и его объявления`}
        />
      </Helmet>

      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <h1 className="mb-5 text-3xl font-bold text-slate-900">
          Профиль
        </h1>

        {isBlocked && (
          <div className="mb-6">
            <ProfileBlockedNotice
              onContactAdmin={handleContactAdmin}
            />
          </div>
        )}

        <ProfileHeader
          user={user}
          isStaff={isStaff}
          isModerator={isModerator}
          listingsCount={listings.length}
          promotionCost={promotionCost}
          onAvatarClick={() => setAvatarModal(true)}
          onRatingsClick={() => setActiveTab("ratings")}
          onOpenSettings={() => setProfileModal(true)}
          onContactAdmin={handleContactAdmin}
          onLogout={handleLogout}
        />

        
{/* Статус согласия на обработку персональных данных */}
<div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
  <div className="flex items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
      <ShieldCheck className="h-5 w-5 text-emerald-600" />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-gray-800">
          Согласие на обработку персональных данных
        </span>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            user?.acceptedTerms
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {user?.acceptedTerms ? "Предоставлено" : "Отозвано"}
        </span>
      </div>

      
{user?.acceptedTerms ? (
  <div className="mt-2">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
      <span className="flex items-center gap-1.5">
        <CalendarDays className="h-4 w-4 text-gray-400" />
        Дата предоставления:
        <strong className="text-gray-800">
          {user.acceptedTermsDate
            ? new Date(user.acceptedTermsDate).toLocaleDateString("ru-RU", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })
            : "Не указана"}
        </strong>
      </span>

      <span className="text-gray-500">
        Версия: {user.acceptedTermsVersion || "Не указана"}
      </span>
    </div>

    <button
      type="button"
      onClick={() => setShowWithdrawConfirm(true)}
      disabled={withdrawingConsent}
      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <ShieldCheck className="h-4 w-4" />
      {withdrawingConsent ? "Обработка..." : "Отозвать согласие"}
    </button>
  </div>
) : (
  <div className="mt-2">
    <p className="text-sm text-gray-600">
      Согласие отозвано. Дата отзыва:{" "}
      {user?.consentWithdrawnAt
        ? new Date(user.consentWithdrawnAt).toLocaleDateString("ru-RU")
        : "Не указана"}
    </p>

    <button
      type="button"
      onClick={handleRestoreConsent}
      disabled={withdrawingConsent}
      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <ShieldCheck className="h-4 w-4" />
      {withdrawingConsent ? "Обработка..." : "Принять согласие"}
    </button>
  </div>
)}

    </div>
  </div>
</div>


        <ProfileTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          listingsCount={listings.length}
          ratingsCount={ratings.length}
          reportsCount={reports.length}
        />

        {activeTab === "listings" && (
  <ListingsTab
    user={user}
    listings={listings}
    promotionCost={promotionCost}
    promotingListingId={promotingListingId}
    changingPriceListingId={changingPriceListingId}
    onPromote={handlePromote}
    onChangePrice={handleChangePrice}
    onDeleteClick={setDeleteItem}
  />
)}

        {activeTab === "ratings" && (
          <RatingsTab
            user={user}
            ratings={ratings}
            isBlocked={isBlocked}
            replyRatingId={replyRatingId}
            setReplyRatingId={setReplyRatingId}
            replyText={replyText}
            setReplyText={setReplyText}
            replyLoading={replyLoading}
            onReply={handleReplyToRating}
          />
        )}

        {activeTab === "reports" && (
          <ReportsTab
            reports={reports}
            reportsLoading={reportsLoading}
            reportsError={reportsError}
            onRefresh={loadMyReports}
          />
        )}

        {profileMessage && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {profileMessage}
          </div>
        )}
      </div>

      {/* Удаление объявления */}
      <DeleteListingModal
        listing={deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={() => handleDelete(deleteItem?._id)}
      />

      {/* Аватар */}
      <AvatarModal
        open={avatarModal}
        user={user}
        imagePreview={imagePreview}
        imageFile={imageFile}
        uploading={uploading}
        onFileChange={handleAvatarChange}
        onClose={handleCloseAvatar}
        onUpload={handleAvatarUpload}
      />

      {/* Настройки профиля */}
      <ProfileSettingsModal
  open={profileModal}
  user={user}
  profileForm={profileForm}
  setProfileForm={setProfileForm}
  profileError={profileError}
  savingProfile={savingProfile}
  withdrawingConsent={withdrawingConsent}
  onWithdrawConsent={handleWithdrawConsent}
  onRestoreConsent={handleRestoreConsent}
  onClose={() => setProfileModal(false)}
  onAvatarClick={() => {
    setProfileModal(false);
    setAvatarModal(true);
  }}
  onSubmit={handleUpdateProfile}
/>


{/* Подтверждение отзыва согласия */}
{showWithdrawConfirm && (
  <div className="fixed inset-0 z-120 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
    <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
      <button
        type="button"
        onClick={() => setShowWithdrawConfirm(false)}
        disabled={withdrawingConsent}
        className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        aria-label="Закрыть"
      >
        <X size={20} />
      </button>

      <div className="p-6 sm:p-7">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100">
          <AlertTriangle className="h-7 w-7 text-amber-600" />
        </div>

        <h2 className="text-xl font-bold text-slate-900">
          Отозвать согласие?
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Вы действительно хотите отозвать согласие на обработку персональных
          данных?
        </p>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-relaxed text-amber-900">
            После отзыва согласия использование отдельных функций сервиса
            может быть ограничено. Для дальнейшего использования таких функций
            потребуется повторно предоставить согласие.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setShowWithdrawConfirm(false)}
            disabled={withdrawingConsent}
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Отменить
          </button>

          <button
            type="button"
            onClick={async () => {
              await handleWithdrawConsent();
              setShowWithdrawConfirm(false);
            }}
            disabled={withdrawingConsent}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {withdrawingConsent ? "Отзыв согласия..." : "Да, отозвать согласие"}
          </button>
        </div>
      </div>
    </div>
  </div>
)}

    </MainLayout>
  );
}
