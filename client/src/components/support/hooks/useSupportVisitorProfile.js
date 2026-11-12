
import { useCallback, useEffect } from "react";

export default function useSupportVisitorProfile({
  user,
  isSupportStaff,
  guestId,
  nameInput,
  emailInput,
  setVisitorName,
  setNameInput,
  setNameError,
  setVisitorEmail,
  setEmailInput,
}) {
  useEffect(() => {
    if (!user?._id || isSupportStaff) return;

    try {
      const savedName = localStorage.getItem(
        `bb-support-name-${user._id}`
      );

      setVisitorName(savedName || "");
      setNameInput(savedName || "");
    } catch (error) {
      console.error("Ошибка загрузки имени:", error);
    }
  }, [
    user?._id,
    isSupportStaff,
    setVisitorName,
    setNameInput,
  ]);

  const handleSaveName = useCallback(
    (e) => {
      e.preventDefault();

      const name = nameInput.trim().replace(/\s+/g, " ");
      const email = emailInput.trim().toLowerCase();

      if (name.length < 2 || name.length > 50) {
        setNameError("Введите имя от 2 до 50 символов.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setNameError("Введите корректный email.");
        return;
      }

      if (!user?._id && !guestId) {
        setNameError(
          "Не удалось определить посетителя. Обновите страницу."
        );
        return;
      }

      try {
        if (user?._id) {
          localStorage.setItem(
            `bb-support-name-${user._id}`,
            name
          );
        } else {
          localStorage.setItem("bb-support-guest-name", name);
          localStorage.setItem("bb-support-guest-email", email);
        }

        setVisitorName(name);
        setNameInput(name);
        setVisitorEmail(email);
        setEmailInput(email);
        setNameError("");
      } catch (error) {
        console.error("Ошибка сохранения данных клиента:", error);
        setNameError(
          "Не удалось сохранить данные. Попробуйте ещё раз."
        );
      }
    },
    [
      nameInput,
      emailInput,
      user?._id,
      guestId,
      setVisitorName,
      setNameInput,
      setNameError,
      setVisitorEmail,
      setEmailInput,
    ]
  );

  return { handleSaveName };
}
