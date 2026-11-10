import express from "express";
import Listing from "../models/Listing.js";
import Category from "../models/Category.js";
import { slugify } from "../utils/slugify.js";

const router = express.Router();

const SITE_URL = "https://alexbox.pro";

router.get("/sitemap.xml", async (req, res) => {
  try {
    const [listings, categories] = await Promise.all([
      Listing.find({ status: "approved" })
  .select("_id title updatedAt")
  .lean(),

      Category.find({})
        .select("_id slug updatedAt")
        .lean(),
    ]);

    const urls = [];

    // Главная
    urls.push(`
      <url>
        <loc>${SITE_URL}/</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
    `);

    // Основные страницы
    const staticPages = [
      {
        path: "/",
        changefreq: "daily",
        priority: "1.0",
      },
      {
        path: "/favorites",
        changefreq: "weekly",
        priority: "0.3",
      },
    ];

    staticPages.forEach((page) => {
      if (page.path === "/") return;

      urls.push(`
        <url>
          <loc>${SITE_URL}${page.path}</loc>
          <changefreq>${page.changefreq}</changefreq>
          <priority>${page.priority}</priority>
        </url>
      `);
    });

    // Категории
    categories.forEach((category) => {
      if (!category.slug) return;

      urls.push(`
        <url>
          <loc>${SITE_URL}/category/${encodeURIComponent(
        category.slug
      )}</loc>
          <lastmod>${new Date(
            category.updatedAt || Date.now()
          ).toISOString()}</lastmod>
          <changefreq>daily</changefreq>
          <priority>0.8</priority>
        </url>
      `);
    });

    // Объявления
   listings.forEach((listing) => {
  const slug = slugify(listing.title);

  urls.push(`
    <url>
      <loc>${SITE_URL}/listing/${listing._id}/${slug}</loc>
      <lastmod>${new Date(listing.updatedAt || Date.now()).toISOString()}</lastmod>
      <changefreq>weekly</changefreq>
      <priority>0.8</priority>
    </url>
  `);
});

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
>
${urls.join("\n")}
</urlset>`;

    res
      .status(200)
      .set("Content-Type", "application/xml; charset=utf-8")
      .send(sitemap);
  } catch (error) {
    console.error("SITEMAP ERROR:", error);

    res.status(500).send("Error generating sitemap");
  }
});
router.get("/robots.txt", (req, res) => {
  res
    .type("text/plain")
    .send(`User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`);
});

export default router;