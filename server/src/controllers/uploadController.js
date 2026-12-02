
import cloudinary from "../config/cloudinary.js";

export const uploadImage = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    // Разрешённые папки Cloudinary
    const allowedFolders = ["categories", "listings", "club"];

const folder = allowedFolders.includes(req.body.folder)
  ? req.body.folder
  : "listings";

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder,
            format: "webp",
            transformation: [
              {
                width: 1200,
                crop: "limit",
              },
              {
                quality: "auto:good",
              },
            ],
          },
          (error, result) => {
            if (error) {
              console.error("CLOUDINARY ERROR:", error);
              reject(error);
            } else {
              resolve(result);
            }
          }
        )
        .end(file.buffer);
    });

    return res.json({
      url: result.secure_url,
    });
  } catch (error) {
    console.error("UPLOAD ERROR:", error);

    return res.status(500).json({
      message: error.message || "Image upload failed",
    });
  }
};
