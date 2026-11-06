
import { Helmet } from "react-helmet-async";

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
    handleDelete,
    handleReplyToRating,
    handleAvatarChange,
    handleAvatarUpload,
    handleCloseAvatar,
    handleUpdateProfile,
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
            onPromote={handlePromote}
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
        onClose={() => setProfileModal(false)}
        onAvatarClick={() => {
          setProfileModal(false);
          setAvatarModal(true);
        }}
        onSubmit={handleUpdateProfile}
      />
    </MainLayout>
  );
}
