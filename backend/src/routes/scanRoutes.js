const express = require("express");

const {
  uploadScan,
  getPatientScans,
  getScanById,
  getScanImage,
  deleteScan
} = require("../controllers/scanController");

const authenticate = require("../middleware/authMiddleware");

const upload = require("../config/upload");


const router = express.Router();


// =====================================
// UPLOAD SCAN
// =====================================

router.post(
  "/upload",
  authenticate,
  upload.single("scan"),
  uploadScan
);


// =====================================
// GET PATIENT SCANS
// =====================================

router.get(
  "/patient/:patient_id",
  authenticate,
  getPatientScans
);


// =====================================
// GET SCAN BY ID
// =====================================

router.get(
  "/:id",
  authenticate,
  getScanById
);


// =====================================
// GET SCAN IMAGE
// =====================================

router.get(
  "/:id/image",
  authenticate,
  getScanImage
);


// =====================================
// DELETE SCAN
// =====================================

router.delete(
  "/:id",
  authenticate,
  deleteScan
);


module.exports = router;