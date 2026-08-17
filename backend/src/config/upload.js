const multer = require("multer");
const path = require("path");
const fs = require("fs");


// =====================================
// UPLOAD DIRECTORY
// =====================================

const uploadDirectory = path.join(
  __dirname,
  "../../uploads/scans"
);


// Create directory if it doesn't exist

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true
  });
}


// =====================================
// STORAGE
// =====================================

const storage = multer.diskStorage({

  destination: (req, file, cb) => {

    cb(null, uploadDirectory);

  },


  filename: (req, file, cb) => {

    const extension = path.extname(file.originalname);

    const uniqueName =
      `scan-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

    cb(null, uniqueName);

  }

});


// =====================================
// FILE FILTER
// =====================================

const fileFilter = (req, file, cb) => {

  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png"
  ];


  if (allowedTypes.includes(file.mimetype)) {

    cb(null, true);

  } else {

    cb(
      new Error("Only JPG, JPEG and PNG images are allowed."),
      false
    );

  }

};


// =====================================
// MULTER
// =====================================

const upload = multer({

  storage: storage,

  fileFilter: fileFilter,

  limits: {

    fileSize: 10 * 1024 * 1024

  }

});


module.exports = upload;