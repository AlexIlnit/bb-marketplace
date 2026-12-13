
import { Helmet } from "react-helmet-async";
import { LoaderCircle } from "lucide-react";

import MainLayout from "../../layouts/MainLayout";

import ListingTitleSection from "../../components/create-listing/ListingTitleSection";
import CategorySection from "../../components/create-listing/CategorySection";
import CharacteristicsSection from "../../components/create-listing/CharacteristicsSection";
import ConditionSection from "../../components/create-listing/ConditionSection";
import DescriptionSection from "../../components/create-listing/DescriptionSection";
import PhotosSection from "../../components/create-listing/PhotosSection";
import PriceSection from "../../components/create-listing/PriceSection";
import LocationSection from "../../components/create-listing/LocationSection";
import SellerSection from "../../components/create-listing/SellerSection";
import ContactSection from "../../components/create-listing/ContactSection";
import ProgressSidebar from "../../components/create-listing/ProgressSidebar";
import CategoryModal from "../../components/create-listing/CategoryModal";
import SubmitSection from "../../components/create-listing/SubmitSection";

import useCreateListing from "../../hooks/create-listing/useCreateListing";

import { regions } from "../../data/regions";

export default function CreateListing() {
  const {
    isEditing,
    user,

    form,
    handleChange,

    characteristics,

    isFree,
    handlePriceChange,
    handleFreeChange,

    loading,
    loadingListing,

    region,
    city,
    availableCities,
    handleRegionChange,
    handleCityChange,

    // Фотографии
    MAX_IMAGES,
    images,
    previews,
    existingImages,
    noPhotos,
    handleImageSelect,
    removeImage,
    removeExistingImage,
    toggleNoPhotos,

    // Категории
    selectedCategory,
    showCategoryModal,
    categoryPath,
    rootCategories,
    selectCategory,
    getSubcategories,
    openCategory,
    openCategoryModal,
    closeCategoryModal,
    goBackCategory,
    resetCategoryPath,

    // Характеристики
    characteristicConfig,
    handleCharacteristicChange,
    getFieldOptions,
    isFieldDisabled,
    getFieldPlaceholder,

    // Прогресс
    steps,
    activeStep,
    sectionIndexes,
    sectionNumbers,
    isStepCompleted,
    progress,
    completedCount,
    setStepRef,
    scrollToStep,

    handleSubmit,
  } = useCreateListing();

  const pageTitle = isEditing
    ? "Редактирование объявления | ZEO"
    : "Подать объявление | ZEO";

  const pageDescription = isEditing
    ? "Измените информацию о своём объявлении на ZEO."
    : "Разместите объявление на ZEO — быстро и удобно.";

  return (
    <MainLayout>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href="https://zeo.by/create-listing" />
      </Helmet>

      {loadingListing ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-blue-600"
            />
            <p className="text-sm text-gray-500">
              Загружаем объявление...
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
            {/* Заголовок страницы */}
            <div className="mb-7">
              <div className="mb-2 text-sm text-gray-500">
                Главная / Объявления /{" "}
                <span className="text-gray-800">
                  {isEditing ? "Редактирование" : "Новое объявление"}
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                {isEditing
                  ? "Редактирование объявления"
                  : "Разместить объявление"}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">
                {isEditing
                  ? "Обновите информацию об объявлении. После сохранения изменения будут отправлены на модерацию."
                  : "Заполните информацию о товаре или услуге, добавьте фотографии и укажите способ связи."}
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8">
              {/* Основная форма */}
              <form
                onSubmit={handleSubmit}
                className="min-w-0 space-y-5"
              >
                <ListingTitleSection
                  sectionRef={setStepRef(sectionIndexes.title)}
                  sectionNumber={sectionNumbers.title}
                  value={form.title}
                  onChange={(value) => handleChange("title", value)}
                />

                <CategorySection
                  sectionRef={setStepRef(sectionIndexes.category)}
                  sectionNumber={sectionNumbers.category}
                  selectedCategory={selectedCategory}
                  onOpen={openCategoryModal}
                />

                {characteristicConfig?.fields?.length > 0 && (
                  <CharacteristicsSection
                    sectionRef={setStepRef(sectionIndexes.characteristics)}
                    sectionNumber={sectionNumbers.characteristics}
                    characteristicConfig={characteristicConfig}
                    characteristics={characteristics}
                    onChange={handleCharacteristicChange}
                    getFieldOptions={getFieldOptions}
                    isFieldDisabled={isFieldDisabled}
                    getFieldPlaceholder={getFieldPlaceholder}
                  />
                )}

                <ConditionSection
                  sectionRef={setStepRef(sectionIndexes.condition)}
                  sectionNumber={sectionNumbers.condition}
                  condition={form.condition}
                  sellerType={form.sellerType}
                  onConditionChange={(value) =>
                    handleChange("condition", value)
                  }
                  onSellerTypeChange={(value) =>
                    handleChange("sellerType", value)
                  }
                />

                <DescriptionSection
                  sectionRef={setStepRef(sectionIndexes.description)}
                  sectionNumber={sectionNumbers.description}
                  value={form.description}
                  onChange={(value) => handleChange("description", value)}
                />

                <PhotosSection
                  sectionRef={setStepRef(sectionIndexes.photos)}
                  sectionNumber={sectionNumbers.photos}
                  existingImages={existingImages}
                  previews={previews}
                  maxImages={MAX_IMAGES}
                  isEditing={isEditing}
                  noPhotos={noPhotos}
                  onImageSelect={handleImageSelect}
                  onRemoveExistingImage={removeExistingImage}
                  onRemoveImage={removeImage}
                  onToggleNoPhotos={toggleNoPhotos}
                />

                <PriceSection
                  sectionRef={setStepRef(sectionIndexes.price)}
                  sectionNumber={sectionNumbers.price}
                  price={form.price}
                  isFree={isFree}
                  onPriceChange={handlePriceChange}
                  onFreeChange={handleFreeChange}
                />

                <LocationSection
                  sectionRef={setStepRef(sectionIndexes.location)}
                  sectionNumber={sectionNumbers.location}
                  region={region}
                  city={city}
                  regions={regions}
                  availableCities={availableCities}
                  onRegionChange={handleRegionChange}
                  onCityChange={handleCityChange}
                />

                <SellerSection
                  sectionRef={setStepRef(sectionIndexes.seller)}
                  sectionNumber={sectionNumbers.seller}
                  user={user}
                />

                <ContactSection
                  sectionRef={setStepRef(sectionIndexes.contact)}
                  sectionNumber={sectionNumbers.contact}
                  showPhone={form.showPhone}
                  allowChat={form.allowChat}
                  user={user}
                  onShowPhoneChange={(value) =>
                    handleChange("showPhone", value)
                  }
                  onAllowChatChange={(value) =>
                    handleChange("allowChat", value)
                  }
                />

                <SubmitSection
                  loading={loading}
                  isEditing={isEditing}
                />
              </form>

              {/* Боковая панель прогресса */}
              <div className="order-first lg:order-last">
                <ProgressSidebar
                  steps={steps}
                  activeStep={activeStep}
                  isStepCompleted={isStepCompleted}
                  progress={progress}
                  completedCount={completedCount}
                  onStepClick={scrollToStep}
                />
              </div>
            </div>
          </div>

          {/* Модальное окно категорий */}
          <CategoryModal
            open={showCategoryModal}
            categoryPath={categoryPath}
            rootCategories={rootCategories}
            getSubcategories={getSubcategories}
            onClose={closeCategoryModal}
            onBack={goBackCategory}
            onResetPath={resetCategoryPath}
            onOpenCategory={openCategory}
            onSelectCategory={selectCategory}
          />
        </>
      )}
    </MainLayout>
  );
}
