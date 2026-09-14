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
      });
    }

    res.json(settings);
  } catch (error) {
    console.error("Ошибка получения настроек сайта:", error);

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

    if (siteName !== undefined) {
      settings.siteName = siteName.trim();
    }

    if (address !== undefined) {
      settings.address = address.trim();
    }

    if (phone !== undefined) {
      settings.phone = phone.trim();
    }

    if (telegram !== undefined) {
      settings.telegram = telegram.trim();
    }

    if (email !== undefined) {
      settings.email = email.trim().toLowerCase();
    }

    if (logo !== undefined) {
      settings.logo = logo.trim();
    }

    if (description !== undefined) {
      settings.description = description.trim();
    }

    await settings.save();

    res.json(settings);
  } catch (error) {
    console.error("Ошибка сохранения настроек сайта:", error);

    res.status(500).json({
      message: "Не удалось сохранить настройки сайта",
    });
  }
};