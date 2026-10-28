import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateToken } from "../utils/jwt.js";
import { sendVerifyEmail } from "../utils/sendVerifyEmail.js";
import { sendSms } from "../utils/sendSms.js";
import SiteSettings from "../models/SiteSettings.js";
import { sendPasswordResetEmail } from "../utils/sendPasswordResetEmail.js";


// REGISTER
export const register = async (req, res) => {

  try {

    const {
      name,
      email,
      phone,
      password,
      acceptedTerms,
      acceptedTermsVersion
    } = req.body;



    const exists = await User.findOne({ email });


    if (exists) {

      return res.status(400).json({
        message:"Пользователь уже существует"
      });

    }



    if (acceptedTerms !== true) {

      return res.status(400).json({
        message:
        "Необходимо принять пользовательское соглашение"
      });

    }



    const hashedPassword =
      await bcrypt.hash(password,10);



    const emailToken =
      crypto.randomBytes(32).toString("hex");



    const user = await User.create({

      name,

      email,

      phone,

      password:hashedPassword,


      acceptedTerms:true,

      acceptedTermsVersion:
        acceptedTermsVersion || "1.0",

      acceptedTermsDate:
        new Date(),


      emailVerified:false,

      emailVerifyToken:emailToken,

      emailVerifyExpires:
        Date.now() + 
        24 * 60 * 60 * 1000

    });

await sendVerifyEmail(
  user.email,
  emailToken
);

    // здесь позже подключим Nodemailer

    

    res.json({

      message:
      "Регистрация успешна. Проверьте email",

      email:user.email

    });



  } catch(err){

    res.status(500).json({
      message:err.message
    });

  }

};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Введите email и пароль",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    });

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

    // Подтверждение email обязательно в обоих режимах
    if (user.emailVerified !== true) {
      return res.status(403).json({
        message: "Подтвердите email перед входом",
      });
    }

    // Читаем настройку сайта из MongoDB.
    // Если настройка ещё не создана, используем безопасное
    // для совместимости поведение — SMS включены.
    const settings = await SiteSettings.findOne();

    const smsLoginEnabled =
      settings?.smsLoginEnabled !== false;

    // РЕЖИМ 1: вход без SMS — email + пароль
    if (!smsLoginEnabled) {
      // Удаляем старый незавершённый код, если он остался.
      user.loginCodeHash = null;
      user.loginCodeExpires = null;
      user.loginCodeAttempts = 0;
      user.loginCodeSentAt = null;

      await user.save();

      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        isSupport: user.isSupport,
        role: user.role,
        isBlocked: user.isBlocked,
        token: generateToken(user._id),
      });
    }

    // РЕЖИМ 2: вход с подтверждением по SMS
    if (!user.phone) {
      return res.status(400).json({
        message:
          "Для входа по SMS необходимо добавить номер телефона",
      });
    }

    const code = crypto
      .randomInt(100000, 1000000)
      .toString();

    const loginCodeHash = crypto
      .createHash("sha256")
      .update(code)
      .digest("hex");

    user.loginCodeHash = loginCodeHash;
    user.loginCodeExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    user.loginCodeAttempts = 0;
    user.loginCodeSentAt = new Date();

    await user.save();

    await sendSms(user.phone, code);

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



export const verifyLoginCode = async (req, res) => {
  try {
    const {
      email,
      code,
    } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        message: "Введите код подтверждения",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).json({
        message: "Пользователь не найден",
      });
    }

    if (!user.loginCodeHash) {
      return res.status(400).json({
        message:
          "Сначала необходимо запросить код",
      });
    }

    if (
      !user.loginCodeExpires ||
      user.loginCodeExpires < new Date()
    ) {
      user.loginCodeHash = null;
      user.loginCodeExpires = null;
      user.loginCodeAttempts = 0;
      user.loginCodeSentAt = null;

      await user.save();

      return res.status(400).json({
        message:
          "Срок действия кода истёк",
      });
    }

    if (user.loginCodeAttempts >= 5) {
      user.loginCodeHash = null;
      user.loginCodeExpires = null;
      user.loginCodeAttempts = 0;

      await user.save();

      return res.status(429).json({
        message:
          "Слишком много попыток. Запросите новый код",
      });
    }

    const codeHash = crypto
      .createHash("sha256")
      .update(String(code))
      .digest("hex");

    if (codeHash !== user.loginCodeHash) {
      user.loginCodeAttempts += 1;

      await user.save();

      return res.status(400).json({
        message:
          "Неверный код",
      });
    }

    user.loginCodeHash = null;
    user.loginCodeExpires = null;
    user.loginCodeAttempts = 0;

    await user.save();

    return res.json({
      _id: user._id,

      name: user.name,

      email: user.email,

      phone: user.phone,

      avatar: user.avatar,

      role: user.role,

      isBlocked: user.isBlocked,

      token: generateToken(
        user._id
      ),
    });

  } catch (err) {
    console.error(
      "VERIFY LOGIN CODE ERROR:",
      err
    );

    res.status(500).json({
      message:
        "Ошибка подтверждения кода",
    });
  }
};



// VERIFY EMAIL

export const verifyEmail = async(req,res)=>{

try {

const user = await User.findOne({

emailVerifyToken:req.params.token

});

if(!user){

return res.status(400).send(
"Ссылка недействительна"
);

}



if(
user.emailVerifyExpires < Date.now()
){

return res.status(400).send(
"Срок действия ссылки истёк"
);

}



user.emailVerified = true;

user.emailVerifyToken = null;

user.emailVerifyExpires = null;


await user.save();


console.log(
"EMAIL VERIFIED SUCCESS"
);



res.redirect(
  `${process.env.FRONTEND_URL}/login?verified=true`
);



}catch(err){

console.error(
"VERIFY ERROR:",
err
);


res.status(500).send(
"Ошибка подтверждения email"
);

}

};

// RESEND LOGIN CODE

export const resendLoginCode = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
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
      email: email.toLowerCase().trim(),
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

    if (!user.phone) {
      return res.status(400).json({
        message:
          "Номер телефона не указан",
      });
    }

    if (user.loginCodeSentAt) {
      const secondsPassed =
        (Date.now() -
          user.loginCodeSentAt.getTime()) /
        1000;

      if (secondsPassed < 60) {
        const retryAfter = Math.ceil(
          60 - secondsPassed
        );

        return res.status(429).json({
          message:
            `Повторно отправить код можно через ${retryAfter} сек.`,
          retryAfter,
        });
      }
    }

    const code = crypto
      .randomInt(100000, 1000000)
      .toString();

    const loginCodeHash = crypto
      .createHash("sha256")
      .update(code)
      .digest("hex");

    user.loginCodeHash = loginCodeHash;

    user.loginCodeExpires =
      new Date(
        Date.now() + 5 * 60 * 1000
      );

    user.loginCodeAttempts = 0;

    user.loginCodeSentAt = new Date();

    await user.save();

    await sendSms(
      user.phone,
      code
    );

    return res.json({
      success: true,
      message:
        "Новый код отправлен на телефон",
      retryAfter: 60,
    });

  } catch (err) {
    console.error(
      "RESEND LOGIN CODE ERROR:",
      err
    );

    res.status(500).json({
      message:
        "Не удалось отправить код",
    });
  }
};

/**
 * Запрос восстановления пароля.
 * POST /api/auth/forgot-password
 */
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

    // Одинаковый ответ для существующих и несуществующих аккаунтов.
    const genericResponse = {
      success: true,
      message:
        "Если аккаунт с таким адресом существует, инструкции по восстановлению будут отправлены на почту.",
    };

    const user = await User.findOne({ email });

    if (!user || user.isBlocked) {
      return res.json(genericResponse);
    }

    // Генерируем случайный одноразовый токен.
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
      // Не оставляем активный токен, если письмо отправить не удалось.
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


/**
 * Установка нового пароля по одноразовому токену.
 * POST /api/auth/reset-password
 */
export const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || "").trim();
    const password = req.body.password;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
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
    }).select("+passwordResetTokenHash +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        message: "Ссылка восстановления недействительна или истекла",
      });
    }

    user.password = await bcrypt.hash(password, 10);

    // Ссылка одноразовая: повторное использование невозможно.
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;

    // Инвалидируем незавершённое подтверждение входа по SMS.
    user.loginCodeHash = null;
    user.loginCodeExpires = null;
    user.loginCodeAttempts = 0;
    user.loginCodeSentAt = null;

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
