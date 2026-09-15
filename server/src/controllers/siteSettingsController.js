import SiteSettings from "../models/SiteSettings.js";

// ===============================
// ПОЛУЧИТЬ НАСТРОЙКИ
// ===============================

export const getSiteSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();

    // Если настроек ещё нет — создаём
    if (!settings) {
      settings = await SiteSettings.create({
        siteName: "BB",
        domain: "https://bb.by",
        favicon: "",
      });
    }

    res.json(settings);
  } catch (error) {
    console.error(
      "Ошибка получения настроек сайта:",
      error
    );

    res.status(500).json({
      message: "Не удалось получить настройки сайта",
    });
  }
};


// ===============================
// ОБНОВИТЬ НАСТРОЙКИ
// ===============================

export const updateSiteSettings = async (req, res) => {
  try {
    const {
      siteName,
      domain,
      favicon,
      address,
      phone,
      telegram,
      email,
      logo,
      description,
    } = req.body;

    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = new SiteSettings();
    }

    // Название
    if (siteName !== undefined) {
      settings.siteName = siteName.trim();
    }

    // Домен
    if (domain !== undefined) {
      settings.domain = domain.trim();
    }

    // Favicon
    if (favicon !== undefined) {
      settings.favicon = favicon.trim();
    }

    // Адрес
    if (address !== undefined) {
      settings.address = address.trim();
    }

    // Телефон
    if (phone !== undefined) {
      settings.phone = phone.trim();
    }

    // Telegram
    if (telegram !== undefined) {
      settings.telegram = telegram.trim();
    }

    // Email
    if (email !== undefined) {
      settings.email = email.trim().toLowerCase();
    }

    // Логотип
    if (logo !== undefined) {
      settings.logo = logo.trim();
    }

    // Описание
    if (description !== undefined) {
      settings.description = description.trim();
    }

    await settings.save();

    res.json(settings);
  } catch (error) {
    console.error(
      "Ошибка сохранения настроек сайта:",
      error
    );

    res.status(500).json({
      message: "Не удалось сохранить настройки сайта",
    });
  }
};
