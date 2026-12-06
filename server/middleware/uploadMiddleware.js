const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG or WEBP images are allowed"));
    }
  },
});

// Turns multer errors into clean JSON responses
const handleUpload = (middleware) => (req, res, next) =>
  middleware(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "Each image must be under 5MB"
          : err.message;
      return res.status(400).json({ message });
    }
    next();
  });

module.exports = { upload, handleUpload };
