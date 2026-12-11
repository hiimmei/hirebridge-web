const fs = require('fs');
const path = require('path');

const BASE_UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(__dirname, '../../uploads');

const UPLOAD_FOLDERS = {
  cvs: path.join(BASE_UPLOAD_DIR, 'cvs'),
  avatars: path.join(BASE_UPLOAD_DIR, 'avatars'),
  licenses: path.join(BASE_UPLOAD_DIR, 'licenses'),
};

const ensureUploadDirs = () => {
  Object.values(UPLOAD_FOLDERS).forEach((dirPath) => {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

module.exports = {
  BASE_UPLOAD_DIR,
  UPLOAD_FOLDERS,
  ensureUploadDirs,
};