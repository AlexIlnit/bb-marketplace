import { useEffect, useState } from "react";

export default function useSupportGuestSession({
  userId,
  setVisitorName,
  setNameInput,
}) {
  const [guestId, setGuestId] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");

  const [guestToken, setGuestToken] = useState(
    () => localStorage.getItem("bb-support-guest-token") || ""
  );

  useEffect(() => {
    if (userId) return;

    let id = localStorage.getItem("bb-support-guest-id");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("bb-support-guest-id", id);
    }

    setGuestId(id);

    const savedName =
      localStorage.getItem("bb-support-guest-name") || "";

    const savedEmail =
      localStorage.getItem("bb-support-guest-email") || "";

    setVisitorName(savedName);
    setNameInput(savedName);
    setVisitorEmail(savedEmail);
    setEmailInput(savedEmail);
  }, [userId, setVisitorName, setNameInput]);

  return {
    guestId,
    visitorEmail,
    setVisitorEmail,
    emailInput,
    setEmailInput,
    guestToken,
    setGuestToken,
  };
}