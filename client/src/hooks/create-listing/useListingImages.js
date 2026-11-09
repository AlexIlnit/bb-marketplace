
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_IMAGES = 5;

export default function useListingImages() {
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [noPhotos, setNoPhotos] = useState(false);

  const previewsRef = useRef([]);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  // Освобождаем созданные URL при размонтировании.
  useEffect(() => {
    return () => {
      previewsRef.current.forEach((preview) => {
        if (preview?.url) {
          URL.revokeObjectURL(preview.url);
        }
      });
    };
  }, []);

  // Добавление фотографий.
  const handleImageSelect = useCallback((event) => {
    const input = event.target;
    const selectedFiles = Array.from(input.files || []);

    // Позволяем повторно выбрать тот же файл.
    input.value = "";

    if (!selectedFiles.length) return;

    if (noPhotos) {
      setNoPhotos(false);
    }

    const availableSlots =
      MAX_IMAGES - existingImages.length - images.length;

    if (availableSlots <= 0) {
      alert("Можно добавить не более 5 фотографий.");
      return;
    }

    const validFiles = selectedFiles.filter((file) => {
      if (!file.type.startsWith("image/")) {
        return false;
      }

      return true;
    });

    if (validFiles.length !== selectedFiles.length) {
      alert("Некоторые файлы пропущены: разрешены только изображения.");
    }

    const filesToAdd = validFiles.slice(0, availableSlots);

    if (validFiles.length > availableSlots) {
      alert(`Можно добавить ещё только ${availableSlots} фотографий.`);
    }

    if (!filesToAdd.length) return;

    const newPreviews = filesToAdd.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...filesToAdd]);
    setPreviews((prev) => [...prev, ...newPreviews]);
  }, [images.length, existingImages.length, noPhotos]);

  // Удаление новой фотографии.
  const removeImage = useCallback((index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));

    setPreviews((prev) => {
      const preview = prev[index];

      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }

      return prev.filter((_, i) => i !== index);
    });
  }, []);

  // Удаление ранее загруженной фотографии.
  const removeExistingImage = useCallback((index) => {
    setExistingImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  }, []);

  // Переключение публикации без фотографий.
  const toggleNoPhotos = useCallback((checked) => {
    setNoPhotos(checked);

    if (checked) {
      previewsRef.current.forEach((preview) => {
        if (preview?.url) {
          URL.revokeObjectURL(preview.url);
        }
      });

      previewsRef.current = [];
      setImages([]);
      setPreviews([]);
    }
  }, []);

  // Полная очистка фотографий.
  const resetImages = useCallback(() => {
    previewsRef.current.forEach((preview) => {
      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }
    });

    previewsRef.current = [];

    setImages([]);
    setPreviews([]);
    setExistingImages([]);
    setNoPhotos(false);
  }, []);

  return {
    MAX_IMAGES,
    images,
    setImages,
    previews,
    setPreviews,
    existingImages,
    setExistingImages,
    noPhotos,
    setNoPhotos,
    previewsRef,
    handleImageSelect,
    removeImage,
    removeExistingImage,
    toggleNoPhotos,
    resetImages,
  };
}
