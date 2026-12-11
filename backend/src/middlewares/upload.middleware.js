const path = require('path');
const multer = require('multer');
const ApiError = require('../utils/apiError');
const { UPLOAD_FOLDERS, ensureUploadDirs } = require('../config/storage.config');

ensureUploadDirs();

const sanitizeBaseName = (originalName) => {
  const ext = path.extname(originalName).toLowerCase();
  const base = path
    .basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  return { base: base || 'file', ext };
};

const createDiskStorage = (folderKey) => {
  const dest = UPLOAD_FOLDERS[folderKey] || UPLOAD_FOLDERS.cvs;
  return multer.diskStorage({
    destination: (req, file, cb) => {
      ensureUploadDirs();
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const { base, ext } = sanitizeBaseName(file.originalname);
      const userId = req.user?.id || 'guest';
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      cb(null, `u${userId}-${base}-${uniqueSuffix}${ext}`);
    },
  });
};

const createFileFilter = (allowedMimeTypes, allowedExtensions, label) => {
  return (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeOk = allowedMimeTypes.includes(file.mimetype);
    const extOk = allowedExtensions.includes(ext);

    if (!mimeOk || !extOk) {
      return cb(
        new ApiError(
          400,
          `Invalid ${label} file format. Allowed: ${allowedExtensions.join(', ')}`
        ),
        false
      );
    }
    return cb(null, true);
  };
};

const wrapSingleUpload = (multerMiddleware) => {
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new ApiError(400, 'Uploaded file exceeds maximum allowed size'));
        }
        return next(new ApiError(400, `Upload error: ${err.message}`));
      }

      return next(err);
    });
  };
};

const cvMulter = multer({
  storage: createDiskStorage('cvs'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFileFilter(['application/pdf'], ['.pdf'], 'CV'),
});

const avatarMulter = multer({
  storage: createDiskStorage('avatars'),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: createFileFilter(
    ['image/jpeg', 'image/png', 'image/webp'],
    ['.jpg', '.jpeg', '.png', '.webp'],
    'avatar'
  ),
});

const licenseMulter = multer({
  storage: createDiskStorage('licenses'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFileFilter(
    ['application/pdf', 'image/jpeg', 'image/png'],
    ['.pdf', '.jpg', '.jpeg', '.png'],
    'business license'
  ),
});

const uploadCv = wrapSingleUpload(cvMulter.single('cv'));
const uploadAvatar = wrapSingleUpload(avatarMulter.single('avatar'));
const uploadLicense = wrapSingleUpload(licenseMulter.single('license'));

module.exports = {
  uploadCv,
  uploadAvatar,
  uploadLicense,
};