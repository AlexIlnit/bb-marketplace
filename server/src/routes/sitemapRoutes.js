
import express from "express";

import Listing from "../models/Listing.js";
import Category from "../models/Category.js";

import { slugify } from "../utils/slugify.js";

const router = express.Router();

const SITE_URL = "https://zeo.by";

// =====================================================
// СТАТИЧЕСКИЕ СТРАНИЦЫ
// =====================================================

const staticPages = [
  {
    path: "/",
    changefreq: "daily",
    priority: "1.0",
  },
  {
    path: "/club",
    changefreq: "daily",
    priority: "0.8",
  },
  {
    path: "/trust",
    changefreq: "weekly",
    priority: "0.8",
  },
  {
    path: "/radar",
    changefreq: "daily",
    priority: "0.8",
  },
  {
    path: "/find",
    changefreq: "daily",
    priority: "0.8",
  },
  {
    path: "/price-drop",
    changefreq: "daily",
    priority: "0.8",
  },
  {
    path: "/rules",
    changefreq: "monthly",
    priority: "0.5",
  },
  {
    path: "/terms",
    changefreq: "monthly",
    priority: "0.4",
  },
  {
    path: "/privacy",
    changefreq: "monthly",
    priority: "0.4",
  },
  {
    path: "/personal-data",
    changefreq: "monthly",
    priority: "0.4",
  },
  {
    path: "/offer",
    changefreq: "monthly",
    priority: "0.4",
  },
  {
    path: "/copyright",
    changefreq: "monthly",
    priority: "0.4",
  },
  {
    path: "/sitemap",
    changefreq: "monthly",
    priority: "0.4",
  },
];

// =====================================================
// XML ESCAPE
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
// LASTMOD
// =====================================================

const formatLastmod = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return `<lastmod>${parsedDate.toISOString()}</lastmod>`;
};

// =====================================================
// XML URL
// =====================================================

const createUrl = ({
  loc,
  lastmod,
  changefreq,
  priority,
}) => `
  <url>
    <loc>${escapeXml(loc)}</loc>
    ${formatLastmod(lastmod)}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>
`;

// =====================================================
// SITEMAP.XML
// =====================================================

router.get("/sitemap.xml", async (req, res) => {
  try {
    const [listings, categories] = await Promise.all([
      Listing.find({
        status: "approved",
      })
        .select("_id title updatedAt createdAt")
        .lean(),

      Category.find({
        slug: {
          $exists: true,
          $ne: "",
        },
      })
        .select("_id slug updatedAt createdAt")
        .lean(),
    ]);

    const urls = [];

    // -------------------------------------------------
    // СТАТИЧЕСКИЕ СТРАНИЦЫ
    // -------------------------------------------------

    staticPages.forEach((page) => {
      urls.push(
        createUrl({
          loc: `${SITE_URL}${page.path}`,
          changefreq: page.changefreq,
          priority: page.priority,
        })
      );
    });

    // -------------------------------------------------
    // ВСЕ КАТЕГОРИИ И ПОДКАТЕГОРИИ MONGODB
    // -------------------------------------------------

    categories.forEach((category) => {
      if (!category.slug) return;

      urls.push(
        createUrl({
          loc: `${SITE_URL}/category/${encodeURIComponent(
            category.slug
          )}`,
          lastmod:
            category.updatedAt || category.createdAt,
          changefreq: "weekly",
          priority: "0.7",
        })
      );
    });

    // -------------------------------------------------
    // ОПУБЛИКОВАННЫЕ ОБЪЯВЛЕНИЯ
    // -------------------------------------------------

    listings.forEach((listing) => {
      if (!listing.title) return;

      const slug = slugify(listing.title);

      urls.push(
        createUrl({
          loc: `${SITE_URL}/listing/${listing._id}/${encodeURIComponent(
            slug
          )}`,
          lastmod:
            listing.updatedAt || listing.createdAt,
          changefreq: "weekly",
          priority: "0.7",
        })
      );
    });

    // -------------------------------------------------
    // ФОРМИРУЕМ XML
    // -------------------------------------------------

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

    res
      .status(200)
      .set({
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=1800",
      })
      .send(sitemap);

  } catch (error) {
    console.error("SITEMAP ERROR:", error);

    res.status(500).send(
      "Error generating sitemap"
    );
  }
});

// =====================================================
// ROBOTS.TXT
// =====================================================

router.get("/robots.txt", (req, res) => {
  res
    .status(200)
    .type("text/plain")
    .send(`User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`);
});

export default router;
