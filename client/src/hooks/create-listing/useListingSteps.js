
import { useCallback, useEffect, useRef, useState } from "react";

export default function useListingSteps({
  form = {},
  user,
  characteristicConfig,
  characteristics = {},
  existingImages = [],
  images = [],
  isEditing,
  noPhotos,
  region,
  city,
}) {
  const [activeStep, setActiveStep] = useState(1);
  const stepRefs = useRef([]);

  // Характеристики учитываются только тогда, когда есть реальные поля.
  const hasCharacteristics =
    (characteristicConfig?.fields?.length ?? 0) > 0;

  const steps = [
    "Название объявления",
    "Категория",
    ...(hasCharacteristics ? [characteristicConfig.title || "Характеристики"] : []),
    "Состояние и продавец",
    "Описание",
    "Фотографии",
    "Цена",
    "Местоположение",
    "Информация о продавце",
    "Способы связи",
  ];

  // Индексы секций начинаются с нуля.
  const sectionIndexes = {
    title: 0,
    category: 1,
    characteristics: 2,
    condition: hasCharacteristics ? 3 : 2,
    description: hasCharacteristics ? 4 : 3,
    photos: hasCharacteristics ? 5 : 4,
    price: hasCharacteristics ? 6 : 5,
    location: hasCharacteristics ? 7 : 6,
    seller: hasCharacteristics ? 8 : 7,
    contact: hasCharacteristics ? 9 : 8,
  };

  // Номера этапов начинаются с единицы.
  const sectionNumbers = {
    title: 1,
    category: 2,
    characteristics: 3,
    condition: hasCharacteristics ? 4 : 3,
    description: hasCharacteristics ? 5 : 4,
    photos: hasCharacteristics ? 6 : 5,
    price: hasCharacteristics ? 7 : 6,
    location: hasCharacteristics ? 8 : 7,
    seller: hasCharacteristics ? 9 : 8,
    contact: hasCharacteristics ? 10 : 9,
  };

  const setStepRef = useCallback(
    (index) => (element) => {
      stepRefs.current[index] = element;
    },
    []
  );

  const isStepCompleted = useCallback(
    (step) => {
      const requiredFields = characteristicConfig?.fields?.filter(
        (field) => field.required
      ) ?? [];

      const characteristicsCompleted = requiredFields.every((field) => {
        const value = characteristics[field.name];

        return (
          value !== undefined &&
          value !== null &&
          String(value).trim() !== ""
        );
      });

      const completedSteps = {
        1: Boolean(form.title?.trim()),
        2: Boolean(form.category),
        3: hasCharacteristics
          ? characteristicsCompleted
          : Boolean(form.condition && form.sellerType),
        4: hasCharacteristics
          ? Boolean(form.condition && form.sellerType)
          : Boolean(form.description?.trim()),
        5: hasCharacteristics
          ? Boolean(form.description?.trim())
          : (
              existingImages.length + images.length > 0 ||
              (!isEditing && noPhotos)
            ),
        6: hasCharacteristics
          ? (
              existingImages.length + images.length > 0 ||
              (!isEditing && noPhotos)
            )
          : form.price !== "" && Number(form.price) >= 0,
        7: hasCharacteristics
          ? form.price !== "" && Number(form.price) >= 0
          : Boolean(region && city),
        8: hasCharacteristics
          ? Boolean(region && city)
          : Boolean(user?.name && user?.phone),
        9: hasCharacteristics
          ? Boolean(user?.name && user?.phone)
          : Boolean(form.showPhone || form.allowChat),
        10: Boolean(form.showPhone || form.allowChat),
      };

      return Boolean(completedSteps[step]);
    },
    [
      form,
      user,
      characteristicConfig,
      characteristics,
      existingImages,
      images,
      isEditing,
      noPhotos,
      region,
      city,
      hasCharacteristics,
    ]
  );

  // Отслеживаем секцию, которая находится в области просмотра.
  useEffect(() => {
    const elements = stepRefs.current.filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visibleEntries.length) {
          const index = stepRefs.current.indexOf(
            visibleEntries[0].target
          );

          if (index !== -1) {
            setActiveStep(index + 1);
          }
        }
      },
      {
        rootMargin: "-15% 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [hasCharacteristics, steps.length]);

  // Процент заполнения формы.
  const completedCount = steps.reduce(
    (count, _, index) =>
      count + (isStepCompleted(index + 1) ? 1 : 0),
    0
  );

  const progress = steps.length
    ? Math.round((completedCount / steps.length) * 100)
    : 0;

  // Переход к выбранному разделу.
  const scrollToStep = (number) => {
    const element = stepRefs.current[number - 1];

    if (!element) return;

    setActiveStep(number);

    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return {
    steps,
    activeStep,
    setActiveStep,
    stepRefs,
    setStepRef,
    sectionIndexes,
    sectionNumbers,
    isStepCompleted,
    progress,
    completedCount,
    scrollToStep,
  };
}
