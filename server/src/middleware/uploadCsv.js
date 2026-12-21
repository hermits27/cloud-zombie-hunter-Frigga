import multer from 'multer';

const ONE_MB = 1024 * 1024;

// The file stays in memory. We read it once and never save it to disk.
export const uploadCsv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: ONE_MB, files: 1 },
}).single('file');
