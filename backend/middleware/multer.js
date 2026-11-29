import multer from "multer";
import os from "os";
import path from "path";

const storage = multer.diskStorage({
  destination: function (_req, _file, callback) {
    callback(null, os.tmpdir());
  },
  filename: function (_req, file, callback) {
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    callback(null, safeName);
  },
});

const fileFilter = (_req, file, callback) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimeOk = allowedTypes.test(file.mimetype);
  const extOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  if (mimeOk && extOk) {
    callback(null, true);
  } else {
    callback(new Error("Only image files (jpeg, jpg, png, gif, webp) are allowed."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export default upload;
