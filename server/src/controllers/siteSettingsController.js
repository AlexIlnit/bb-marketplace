import SiteSettings from "../models/SiteSettings.js";

// ===============================
// ПОЛУЧИТЬ НАСТРОЙКИ
// ===============================

export const getSiteSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = await SiteSettings.create({
        siteName: "BB",
        domain: "https://bb.by",
        favicon: "",
        smsLoginEnabled: true,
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
      smsLoginEnabled,
    } = req.body;

    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = new SiteSettings();
    }

    if (siteName !== undefined) {
      settings.siteName = siteName.trim();
    }

    if (domain !== undefined) {
      settings.domain = domain.trim();
    }

    if (favicon !== undefined) {
      settings.favicon = favicon.trim();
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

    // Техническая настройка входа по SMS
    if (smsLoginEnabled !== undefined) {
      if (typeof smsLoginEnabled !== "boolean") {
        return res.status(400).json({
          message: "smsLoginEnabled должен быть true или false",
        });
      }

      settings.smsLoginEnabled = smsLoginEnabled;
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
