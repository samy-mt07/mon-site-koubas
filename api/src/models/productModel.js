// src/models/productModel.js
const pool = require("../config/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const IS_PROD = process.env.NODE_ENV === "production";
const IMAGES_DIR = path.join(__dirname, "../../../front/public/images");
const s3 = new S3Client({ region: "us-east-1" });
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

if (!IS_PROD && !fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new Error("INVALID_FILE_TYPE"));
    }
    cb(null, true);
  },
});

// Prod: S3 (/uploads/...). Dev: local folder (/images/...), as before.
async function saveImage(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  const name = `${crypto.randomUUID()}${ext}`;
  if (!IS_PROD) {
    fs.writeFileSync(path.join(IMAGES_DIR, name), file.buffer);
    return `/images/${name}`;
  }
  await s3.send(
    new PutObjectCommand({
      Bucket: "aurassens-frontend",
      Key: `uploads/${name}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return `/uploads/${name}`;
}

// Diminue le stock d'un produit (si assez de stock)
async function decreaseStock(productId, quantity, client = pool) {
  const query = `
    UPDATE products
    SET stock_quantity = stock_quantity - $1
    WHERE id = $2 AND stock_quantity >= $1
    RETURNING id, name, stock_quantity
  `;
  const values = [quantity, productId];

  const result = await client.query(query, values);
  return result.rows[0] || null; // null = pas assez de stock
}

module.exports = {
  decreaseStock,
  upload,
  saveImage,
};