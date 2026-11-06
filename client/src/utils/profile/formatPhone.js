export const formatPhone = (value = "") => {
  let digits = String(value).replace(/\D/g, "");

  if (!digits) return "";

  if (String(value).startsWith("+375") && digits.startsWith("375")) {
    digits = digits.slice(3);
  }

  digits = digits.slice(0, 9);

  let result = "+375";

  if (digits.length > 0) {
    result += " (" + digits.slice(0, 2);
  }

  if (digits.length >= 2) {
    result += ")";
  }

  if (digits.length > 2) {
    result += " " + digits.slice(2, 5);
  }

  if (digits.length > 5) {
    result += "-" + digits.slice(5, 7);
  }

  if (digits.length > 7) {
    result += "-" + digits.slice(7, 9);
  }

  return result;
};