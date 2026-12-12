const cloudinary = require('cloudinary').v2;
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const supported = /^image\/(jpeg|png|webp)$/.test(file.mimetype) || file.mimetype === 'application/pdf';
    if (supported) return callback(null, true);
    const error = new Error('Upload a JPG, PNG, WEBP, or PDF file.');
    error.status = 400;
    return callback(error);
  },
});

function uploadBill(req, res, next) {
  if (!req.headers['content-type']?.includes('multipart/form-data')) return next();
  const configured = process.env.CLOUDINARY_CLOUD_NAME
    && process.env.CLOUDINARY_API_KEY
    && process.env.CLOUDINARY_API_SECRET;
  if (!configured) {
    return res.status(503).json({ message: 'Configure Cloudinary in backend/.env before uploading receipts.' });
  }
  return upload.single('bill')(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) return next();
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'digital-warranty-vault', resource_type: 'auto' },
      (uploadError, result) => {
        if (uploadError) return next(uploadError);
        req.file.path = result.secure_url;
        req.file.public_id = result.public_id;
        return next();
      }
    );
    return stream.end(req.file.buffer);
  });
}

module.exports = uploadBill;
