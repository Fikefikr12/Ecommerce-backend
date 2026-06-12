const multer = require('multer');
const path = require('path');

/// STORAGE
const storage = multer.diskStorage({

  destination: function (req, file, cb) {

    cb(null, 'uploads/');
  },

  filename: function (req, file, cb) {

    const uniqueName =
      Date.now() +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

/// FILE FILTER
const fileFilter = (req, file, cb) => {

  /// ACCEPT IMAGE MIME TYPES
  if (
    file.mimetype === 'image/jpeg' ||
    file.mimetype === 'image/jpg' ||
    file.mimetype === 'image/png' ||
    file.mimetype === 'image/webp'
  ) {

    cb(null, true);

  } else {

    cb(
      new Error('Only images are allowed'),
      false,
    );
  }
};

/// MULTER CONFIG
const upload = multer({

  storage: storage,

  fileFilter: fileFilter,

  limits: {

    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = upload;