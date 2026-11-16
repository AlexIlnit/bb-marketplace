
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendPasswordResetEmail = async (email, token) => {
  const frontendUrl = (
    process.env.FRONTEND_URL || "https://alexbox.pro"
  ).replace(/\/+$/, "");

  const url = `${frontendUrl}/forgot-password?token=${encodeURIComponent(token)}`;

  try {
    await transporter.verify();

    const info = await transporter.sendMail({
      from: `"ZEO Marketplace" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Восстановление пароля — ZEO Marketplace",

      text: `
Здравствуйте!

Мы получили запрос на восстановление пароля вашего аккаунта ZEO Marketplace.

Чтобы установить новый пароль, перейдите по ссылке:
${url}

Ссылка действительна в течение 15 минут и может быть использована только один раз.

Если вы не запрашивали восстановление пароля, просто проигнорируйте это письмо. Ваш текущий пароль останется без изменений.

С уважением,
Команда ZEO Marketplace
      `.trim(),

      html: `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Восстановление пароля</title>
</head>

<body style="
  margin:0;
  padding:32px 16px;
  background:#f3f6fc;
  font-family:Arial,Helvetica,sans-serif;
  color:#0f172a;
">
  <div style="
    max-width:560px;
    margin:0 auto;
    overflow:hidden;
    background:#ffffff;
    border:1px solid #e5eaf3;
    border-radius:24px;
    box-shadow:0 16px 48px rgba(15,35,80,0.08);
  ">

    <div style="
      padding:30px 32px;
      background:linear-gradient(135deg,#071631,#102b5c,#1745a0);
      color:#ffffff;
    ">
      <div style="
        display:inline-block;
        padding:10px 13px;
        background:#ffffff;
        border-radius:12px;
        color:#102b5c;
        font-size:21px;
        font-weight:900;
        letter-spacing:-1px;
      ">ZEO</div>

      <span style="
        margin-left:10px;
        font-size:21px;
        font-weight:800;
        vertical-align:middle;
      ">marketplace</span>

      <p style="
        margin:24px 0 0;
        color:#bfdbfe;
        font-size:12px;
        font-weight:bold;
        letter-spacing:1.5px;
      ">ВОССТАНОВЛЕНИЕ ДОСТУПА</p>
    </div>

    <div style="padding:32px;">

      <div style="
        width:52px;
        height:52px;
        line-height:52px;
        text-align:center;
        background:#eff6ff;
        border-radius:16px;
        color:#1d4ed8;
        font-size:25px;
        font-weight:bold;
      ">&#128273;</div>

      <h1 style="
        margin:22px 0 12px;
        font-size:27px;
        line-height:1.3;
        color:#0f172a;
      ">Забыли пароль?</h1>

      <p style="
        margin:0;
        color:#475569;
        font-size:15px;
        line-height:1.8;
      ">
        Мы получили запрос на восстановление пароля
        вашего аккаунта ZEO Marketplace. Нажмите кнопку
        ниже, чтобы установить новый пароль.
      </p>

      <div style="margin:30px 0;text-align:center;">
        <a
          href="${url}"
          style="
            display:inline-block;
            padding:16px 26px;
            background:#1d4ed8;
            background-image:linear-gradient(90deg,#1d4ed8,#4f46e5);
            color:#ffffff;
            text-decoration:none;
            border-radius:13px;
            font-size:15px;
            font-weight:bold;
          "
        >Создать новый пароль &rarr;</a>
      </div>

      <div style="
        padding:16px;
        background:#eff6ff;
        border:1px solid #dbeafe;
        border-radius:14px;
      ">
        <p style="
          margin:0 0 6px;
          color:#1e40af;
          font-size:14px;
          font-weight:bold;
        ">&#128274; Ссылка защищена</p>

        <p style="
          margin:0;
          color:#475569;
          font-size:13px;
          line-height:1.7;
        ">
          Ссылка действует 15 минут и может быть
          использована только один раз.
        </p>
      </div>

      <p style="
        margin:24px 0 8px;
        color:#64748b;
        font-size:13px;
        line-height:1.7;
      ">
        Если кнопка не работает, скопируйте эту ссылку
        и откройте её в браузере:
      </p>

      <p style="
        margin:0;
        overflow-wrap:anywhere;
        font-size:12px;
        line-height:1.7;
      ">
        <a href="${url}" style="color:#2563eb;">${url}</a>
      </p>

      <p style="
        margin:24px 0 0;
        color:#64748b;
        font-size:13px;
        line-height:1.7;
      ">
        Если вы не запрашивали восстановление пароля,
        проигнорируйте это письмо. Ваш текущий пароль
        останется без изменений.
      </p>

    </div>

    <div style="
      padding:22px 32px;
      background:#f8fafc;
      border-top:1px solid #e5eaf3;
      text-align:center;
    ">
      <p style="
        margin:0;
        color:#64748b;
        font-size:12px;
        line-height:1.8;
      ">
        <strong style="color:#334155;">BB Marketplace</strong><br>
        Покупай и продавай с удобством
      </p>
    </div>

  </div>
</body>
</html>
      `,
    });

    console.log("Password reset email sent:", {
      messageId: info.messageId,
      to: email,
    });

    return info;
  } catch (error) {
    console.error("PASSWORD RESET EMAIL ERROR:", error);
    throw error;
  }
};
