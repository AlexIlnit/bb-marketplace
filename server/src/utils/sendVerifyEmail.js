import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendVerifyEmail = async (email, token) => {
  const url = `${process.env.PUBLIC_API_URL}/api/auth/verify/${token}`;

 
  try {
    // Проверяем соединение с Gmail
    await transporter.verify();

    
    const info = await transporter.sendMail({
      from: `"ZEO Market" <${process.env.EMAIL_USER}>`,

      to: email,

      subject: "Подтверждение Email — ZEO Market",

      html: `
        <!DOCTYPE html>
        <html lang="ru">
        <head>
          <meta charset="UTF-8">
        </head>

        <body style="
          margin:0;
          padding:30px;
          background:#f3f4f6;
          font-family:Arial,sans-serif;
        ">

          <div style="
            max-width:600px;
            margin:0 auto;
            background:white;
            padding:30px;
            border-radius:16px;
          ">

            <h2 style="color:#111827;">
              Добро пожаловать в ZEO Market!
            </h2>

            <p style="
              color:#4b5563;
              font-size:16px;
            ">
              Для завершения регистрации подтвердите
              адрес электронной почты.
            </p>

            <div style="text-align:center;margin:30px 0;">

              <a
                href="${url}"
                style="
                  display:inline-block;
                  padding:14px 24px;
                  background:#16a34a;
                  color:white;
                  text-decoration:none;
                  border-radius:10px;
                  font-weight:bold;
                "
              >
                Подтвердить Email
              </a>

            </div>

            <p style="
              color:#6b7280;
              font-size:14px;
            ">
              Ссылка действительна в течение 24 часов.
            </p>

            <p style="
              color:#9ca3af;
              font-size:13px;
            ">
              Если вы не регистрировались в ZEO Market,
              просто проигнорируйте это письмо.
            </p>

          </div>

        </body>
        </html>
      `,
    });

    return info;

  } catch (error) {
    console.error("❌ Ошибка отправки email:");
    console.error(error);

    throw error;
  }
};