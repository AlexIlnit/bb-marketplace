
import mongoose from "mongoose";
import dotenv from "dotenv";
import Listing from "../src/models/Listing.js";

dotenv.config();

const transliterationMap = {
  а: "a", б: "b", в: "v", г: "g", д: "d",
  е: "e", ё: "e", ж: "zh", з: "z", и: "i",
  й: "i", к: "k", л: "l", м: "m", н: "n",
  о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "h", ц: "ts", ч: "ch",
  ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "",
  э: "e", ю: "yu", я: "ya", ў: "u",
};

const createSlugBase = (title) => {
  return String(title || "")
    .toLowerCase()
    .trim()
    .split("")
    .map((char) => transliterationMap[char] ?? char)
    .join("")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "") || "obyavlenie";
};

const generateUniqueSlug = async (title) => {
  const baseSlug = createSlugBase(title);
  let slug = baseSlug;
  let counter = 2;

  while (await Listing.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const listings = await Listing.find({
      $or: [
        { slug: { $exists: false } },
        { slug: null },
        { slug: "" },
      ],
    }).select("_id title slug");

    console.log(`Найдено объявлений без slug: ${listings.length}`);

    let updated = 0;

    for (const listing of listings) {
      const slug = await generateUniqueSlug(listing.title);

      await Listing.updateOne(
        {
          _id: listing._id,
          $or: [
            { slug: { $exists: false } },
            { slug: null },
            { slug: "" },
          ],
        },
        {
          $set: { slug },
        }
      );

      updated++;

      console.log(`${updated}. ${listing.title} → ${slug}`);
    }

    console.log(`\nМиграция завершена. Обновлено: ${updated}`);
  } catch (error) {
    console.error("Ошибка миграции:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrate();
