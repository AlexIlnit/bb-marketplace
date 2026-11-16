
import SiteSettings from "../models/SiteSettings.js";

// ===============================
// ПОЛУЧИТЬ НАСТРОЙКИ
// ===============================

export const getSiteSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = await SiteSettings.create({
        siteName: "ZEO",
        domain: "https://zeo.by",
        favicon: "",
        smsLoginEnabled: true,
        promotionCost: 10,
        publicationReward: 1,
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
      promotionCost,
      publicationReward,
    } = req.body;

    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = new SiteSettings({
        siteName: "ZEO",
        domain: "https://zeo.by",
        smsLoginEnabled: true,
        promotionCost: 10,
        publicationReward: 1,
      });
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

    // Вход по SMS
    if (smsLoginEnabled !== undefined) {
      if (typeof smsLoginEnabled !== "boolean") {
        return res.status(400).json({
          message: "smsLoginEnabled должен быть true или false",
        });
      }

      settings.smsLoginEnabled = smsLoginEnabled;
    }

    // Стоимость продвижения объявления
    if (promotionCost !== undefined) {
      const cost = Number(promotionCost);

      if (
        !Number.isInteger(cost) ||
        cost < 1 ||
        cost > 100000
      ) {
        return res.status(400).json({
          message:
            "Стоимость продвижения должна быть целым числом от 1 до 100000",
        });
      }

      settings.promotionCost = cost;
    }

    // Баллы за публикацию объявления
    if (publicationReward !== undefined) {
      const reward = Number(publicationReward);

      if (
        !Number.isInteger(reward) ||
        reward < 0 ||
        reward > 100000
      ) {
        return res.status(400).json({
          message:
            "Количество баллов должно быть целым числом от 0 до 100000",
        });
      }

      settings.publicationReward = reward;
    }

    await settings.save();

    return res.json(settings);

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
