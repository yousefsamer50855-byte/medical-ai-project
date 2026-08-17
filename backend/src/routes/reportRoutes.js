const express = require("express");

const {
  getReports,
  getReportById,
  downloadReportPDF,
} = require("../controllers/reportController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================
// GET ALL REPORTS
// =====================================

router.get(
  "/",
  authenticate,
  getReports
);


// =====================================
// DOWNLOAD REPORT PDF
// IMPORTANT: PUT BEFORE /:id
// =====================================

router.get(
  "/:id/pdf",
  authenticate,
  downloadReportPDF
);


// =====================================
// GET ONE REPORT
// =====================================

router.get(
  "/:id",
  authenticate,
  getReportById
);


module.exports = router;