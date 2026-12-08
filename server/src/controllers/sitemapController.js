
import Category from "../models/Category.js";

const SITE_URL = "https://zeo.by";

// =====================================================
// ПУБЛИЧНЫЕ СТРАНИЦЫ
// =====================================================

const staticPages = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/club", priority: "0.8", changefreq: "daily" },
  { path: "/trust", priority: "0.8", changefreq: "weekly" },
  { path: "/radar", priority: "0.8", changefreq: "daily" },
  { path: "/find", priority: "0.8", changefreq: "daily" },
  { path: "/price-drop", priority: "0.8", changefreq: "daily" },
  { path: "/rules", priority: "0.5", changefreq: "monthly" },
  { path: "/terms", priority: "0.4", changefreq: "monthly" },
  { path: "/privacy", priority: "0.4", changefreq: "monthly" },
  { path: "/personal-data", priority: "0.4", changefreq: "monthly" },
  { path: "/offer", priority: "0.4", changefreq: "monthly" },
  { path: "/copyright", priority: "0.4", changefreq: "monthly" },
  { path: "/sitemap", priority: "0.4", changefreq: "monthly" },
];

// =====================================================
// ЭКРАНИРОВАНИЕ XML
// =====================================================

const escapeXml = (value) => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
};

// =====================================================
// ФОРМИРОВАНИЕ URL
// =====================================================

const createUrl = (path) => {
  return `${SITE_URL}${path}`;
};

// =====================================================
// ГЕНЕРАЦИЯ SITEMAP.XML
// =====================================================

export const getSitemap = async (req, res) => {
  try {
    // Получаем все категории из MongoDB
    const categories = await Category.find({
      slug: { $exists: true, $ne: "" },
    })
      .select("slug updatedAt")
      .sort({ slug: 1 })
      .lean();

    const urls = [];

    // -------------------------------------------------
    // Статические страницы
    // -------------------------------------------------

    for (const page of staticPages) {
      urls.push({
        loc: createUrl(page.path),
        priority: page.priority,
        changefreq: page.changefreq,
      });
    }

    // -------------------------------------------------
    // Категории и подкатегории
    // -------------------------------------------------

    for (const category of categories) {
      if (!category.slug) continue;

      const url = {
        loc: createUrl(
          `/category/${encodeURIComponent(category.slug)}`
        ),
        priority: "0.7",
        changefreq: "weekly",
      };

      if (category.updatedAt) {
        url.lastmod = new Date(
          category.updatedAt
        ).toISOString();
      }

      urls.push(url);
    }

    // -------------------------------------------------
    // XML
    // -------------------------------------------------

    const xmlUrls = urls.map((url) => {
      return `
  <url>
    <loc>${escapeXml(url.loc)}</loc>
    ${url.lastmod ? `<lastmod>${escapeXml(url.lastmod)}</lastmod>` : ""}
    ${url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : ""}
    <priority>${url.priority}</priority>
  </url>`;
    }).join("");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`;

    res.set({
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800",
    });

    return res.status(200).send(xml);

  } catch (error) {
    console.error("Ошибка генерации sitemap.xml:", error);

    return res.status(500).send(
      "Не удалось сформировать sitemap.xml"
    );
  }
};
