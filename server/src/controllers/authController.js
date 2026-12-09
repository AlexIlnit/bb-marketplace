
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateToken } from "../utils/jwt.js";
import { sendVerifyEmail } from "../utils/sendVerifyEmail.js";
import { sendSms } from "../utils/sendSms.js";
import SiteSettings from "../models/SiteSettings.js";
import { sendPasswordResetEmail } from "../utils/sendPasswordResetEmail.js";

// =====================================================
// HELPERS
// =====================================================

const getPublicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  isSupport: user.isSupport,
  role: user.role,
  isBlocked: user.isBlocked,
});

const clearLoginCode = (user, clearSentAt = true) => {
  user.loginCodeHash = null;
  user.loginCodeExpires = null;
  user.loginCodeAttempts = 0;

  if (clearSentAt) {
    user.loginCodeSentAt = null;
  }
};

const checkSmsCooldown = (user) => {
  if (!user.loginCodeSentAt) {
    return null;
  }

  const secondsPassed =
    (Date.now() - user.loginCodeSentAt.getTime()) / 1000;

  if (secondsPassed >= 60) {
    return null;
  }

  return Math.ceil(60 - secondsPassed);
};

const createLoginCode = () => {
  const code = crypto
    .randomInt(100000, 1000000)
    .toString();

  const hash = crypto
    .createHash("sha256")
    .update(code)
    .digest("hex");

  return { code, hash };
};

const sendLoginSms = async (user, code) => {
  try {
    await sendSms(user.phone, code);
  } catch (error) {
    clearLoginCode(user);
    await user.save();
    throw error;
  }
};

// =====================================================
// REGISTER
// =====================================================

export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      acceptedTerms,
      acceptedTermsVersion,
    } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "Заполните все обязательные поля",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        message: "Пароль должен содержать от 8 до 128 символов",
      });
    }

    if (acceptedTerms !== true) {
      return res.status(400).json({
        message: "Необходимо принять пользовательское соглашение",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const exists = await User.findOne({
      email: normalizedEmail,
    });

    if (exists) {
      return res.status(400).json({
        message: "Пользователь уже существует",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const emailToken = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      password: hashedPassword,

      acceptedTerms: true,
      acceptedTermsVersion: acceptedTermsVersion || "1.0",
      acceptedTermsDate: new Date(),

      emailVerified: false,
      emailVerifyToken: emailToken,
      emailVerifyExpires: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    });

    await sendVerifyEmail(user.email, emailToken);

    return res.json({
      message: "Регистрация успешна. Проверьте email",
      email: user.email,
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);

    return res.status(500).json({
      message: "Ошибка регистрации",
    });
  }
};

// =====================================================
// LOGIN
// =====================================================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Введите email и пароль",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Неверный email или пароль",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Аккаунт заблокирован",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Неверный email или пароль",
      });
    }

    if (user.emailVerified !== true) {
      return res.status(403).json({
        message: "Подтвердите email перед входом",
      });
    }

    const settings = await SiteSettings.findOne();

    // Если настройка отсутствует, SMS-вход включён.
    const smsLoginEnabled =
      settings?.smsLoginEnabled !== false;

    // -------------------------------------------------
    // LOGIN WITHOUT SMS
    // -------------------------------------------------

    if (!smsLoginEnabled) {
      clearLoginCode(user);

      await user.save();

      return res.json({
        ...getPublicUser(user),
        token: generateToken(user),
      });
    }

    // -------------------------------------------------
    // LOGIN WITH SMS
    // -------------------------------------------------

    if (!user.phone) {
      return res.status(400).json({
        message:
          "Для входа по SMS необходимо добавить номер телефона",
      });
    }

    // Ограничение повторной отправки через login.
    const retryAfter = checkSmsCooldown(user);

    if (retryAfter !== null) {
      return res.status(429).json({
        message: `Повторно отправить код можно через ${retryAfter} сек.`,
        retryAfter,
      });
    }

    const { code, hash } = createLoginCode();

    user.loginCodeHash = hash;
    user.loginCodeExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    user.loginCodeAttempts = 0;
    user.loginCodeSentAt = new Date();

    await user.save();

    await sendLoginSms(user, code);

    return res.json({
      success: true,
      requiresPhoneCode: true,
      email: user.email,
      message: "Код подтверждения отправлен на телефон",
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);

    return res.status(500).json({
      message: "Ошибка входа",
    });
  }
};

// =====================================================
// VERIFY LOGIN CODE
// =====================================================

export const verifyLoginCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      code === undefined ||
      code === null
    ) {
      return res.status(400).json({
        message: "Введите код подтверждения",
      });
    }

    if (!/^\d{6}$/.test(String(code))) {
      return res.status(400).json({
        message: "Код должен содержать 6 цифр",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(400).json({
        message: "Пользователь не найден",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Аккаунт заблокирован",
      });
    }

    if (user.emailVerified !== true) {
      return res.status(403).json({
        message: "Подтвердите email перед входом",
      });
    }

    if (!user.loginCodeHash) {
      return res.status(400).json({
        message: "Сначала необходимо запросить код",
      });
    }

    if (
      !user.loginCodeExpires ||
      user.loginCodeExpires < new Date()
    ) {
      clearLoginCode(user);

      await user.save();

      return res.status(400).json({
        message: "Срок действия кода истёк",
      });
    }

    if ((user.loginCodeAttempts || 0) >= 5) {
      // Не очищаем loginCodeSentAt:
      // сохраняем ограничение повторной отправки.
      clearLoginCode(user, false);

      await user.save();

      return res.status(429).json({
        message: "Слишком много попыток. Запросите новый код",
      });
    }

    const codeHash = crypto
      .createHash("sha256")
      .update(String(code))
      .digest("hex");

    if (codeHash !== user.loginCodeHash) {
      user.loginCodeAttempts =
        (user.loginCodeAttempts || 0) + 1;

      if (user.loginCodeAttempts >= 5) {
        clearLoginCode(user, false);

        await user.save();

        return res.status(429).json({
          message: "Слишком много попыток. Запросите новый код",
        });
      }

      await user.save();

      return res.status(400).json({
        message: "Неверный код",
      });
    }

    // Успешное подтверждение.
    clearLoginCode(user);

    await user.save();

    return res.json({
      ...getPublicUser(user),
      token: generateToken(user),
    });
  } catch (err) {
    console.error("VERIFY LOGIN CODE ERROR:", err);

    return res.status(500).json({
      message: "Ошибка подтверждения кода",
    });
  }
};

// =====================================================
// VERIFY EMAIL
// =====================================================

export const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({
      emailVerifyToken: req.params.token,
    });

    if (!user) {
      return res.status(400).send(
        "Ссылка недействительна"
      );
    }

    if (
      !user.emailVerifyExpires ||
      user.emailVerifyExpires < new Date()
    ) {
      return res.status(400).send(
        "Срок действия ссылки истёк"
      );
    }

    user.emailVerified = true;
    user.emailVerifyToken = null;
    user.emailVerifyExpires = null;

    await user.save();

    return res.redirect(
      `${process.env.FRONTEND_URL}/login?verified=true`
    );
  } catch (err) {
    console.error("VERIFY ERROR:", err);

    return res.status(500).send(
      "Ошибка подтверждения email"
    );
  }
};

// =====================================================
// RESEND LOGIN CODE
// =====================================================

export const resendLoginCode = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email обязателен",
      });
    }

    const settings = await SiteSettings.findOne();

    if (settings?.smsLoginEnabled === false) {
      return res.status(403).json({
        message: "Вход по SMS отключён администратором",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.json({
        success: true,
        message:
          "Если аккаунт существует, код будет отправлен",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Аккаунт заблокирован",
      });
    }

    if (user.emailVerified !== true) {
      return res.status(403).json({
        message: "Подтвердите email перед входом",
      });
    }

    if (!user.phone) {
      return res.status(400).json({
        message: "Номер телефона не указан",
      });
    }

    const retryAfter = checkSmsCooldown(user);

    if (retryAfter !== null) {
      return res.status(429).json({
        message: `Повторно отправить код можно через ${retryAfter} сек.`,
        retryAfter,
      });
    }

    const { code, hash } = createLoginCode();

    user.loginCodeHash = hash;
    user.loginCodeExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    user.loginCodeAttempts = 0;
    user.loginCodeSentAt = new Date();

    await user.save();

    await sendLoginSms(user, code);

    return res.json({
      success: true,
      message: "Новый код отправлен на телефон",
      retryAfter: 60,
    });
  } catch (err) {
    console.error("RESEND LOGIN CODE ERROR:", err);

    return res.status(500).json({
      message: "Не удалось отправить код",
    });
  }
};

// =====================================================
// FORGOT PASSWORD
// =====================================================

export const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Введите электронную почту",
      });
    }

    const genericResponse = {
      success: true,
      message:
        "Если аккаунт с таким адресом существует, инструкции по восстановлению будут отправлены на почту.",
    };

    const user = await User.findOne({ email });

    if (!user || user.isBlocked) {
      return res.json(genericResponse);
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.passwordResetTokenHash = resetTokenHash;
    user.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    try {
      await sendPasswordResetEmail(user.email, resetToken);
    } catch (emailError) {
      user.passwordResetTokenHash = null;
      user.passwordResetExpires = null;

      await user.save();

      throw emailError;
    }

    return res.json(genericResponse);
  } catch (err) {
    console.error("FORGOT PASSWORD ERROR:", err);

    return res.status(500).json({
      message: "Не удалось обработать запрос. Попробуйте позже.",
    });
  }
};

// =====================================================
// RESET PASSWORD
// =====================================================

export const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || "").trim();
    const password = req.body.password;

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        message: "Ссылка восстановления недействительна или истекла",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        message: "Пароль должен содержать от 8 до 128 символов",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() },
    }).select(
      "+passwordResetTokenHash +passwordResetExpires"
    );

    if (!user) {
      return res.status(400).json({
        message: "Ссылка восстановления недействительна или истекла",
      });
    }

    user.password = await bcrypt.hash(password, 10);

    // Отзываем все ранее выданные JWT.
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    // Ссылка одноразовая.
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;

    // Сбрасываем незавершённый вход по SMS.
    clearLoginCode(user);

    await user.save();

    return res.json({
      success: true,
      message: "Пароль успешно изменён. Теперь вы можете войти.",
    });
  } catch (err) {
    console.error("RESET PASSWORD ERROR:", err);

    return res.status(500).json({
      message: "Не удалось изменить пароль. Попробуйте позже.",
    });
  }
};
