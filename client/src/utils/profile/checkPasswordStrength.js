export const checkPasswordStrength = (password = "") => {
  let score = 0;

  if (password.length >= 8) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) score++;

  let text = "";

  if (score <= 2) {
    text = "Слабый пароль";
  } else if (score <= 4) {
    text = "Средний пароль";
  } else {
    text = "Надёжный пароль";
  }

  return { score, text };
};