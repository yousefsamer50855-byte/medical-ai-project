const pool = require("../config/database");

// =====================================
// GET REPORTS
// =====================================
const PDFDocument = require("pdfkit");

const getReports = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        s.id AS scan_id,
        s.patient_id,
        p.full_name AS patient_name,
        s.scan_type,
        s.ai_prediction,
        s.ai_confidence,
        s.ai_status,
        s.status,
        s.created_at
      FROM scans s
      INNER JOIN patients p
        ON s.patient_id = p.id
      WHERE s.doctor_id = $1
      AND s.ai_status = 'completed'
      ORDER BY s.created_at DESC
      `,
      [req.user.id]
    );

    res.json({
      success: true,
      count: result.rows.length,
      reports: result.rows,
    });
  } catch (error) {
    console.error("Get reports error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while loading reports.",
    });
  }
};


// =====================================
// GET ONE REPORT
// =====================================

const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        s.id AS scan_id,
        s.patient_id,
        p.full_name AS patient_name,
        p.date_of_birth,
        p.gender,
        p.phone,
        p.medical_history,
        s.scan_type,
        s.file_name,
        s.ai_prediction,
        s.ai_confidence,
        s.ai_status,
        s.status,
        s.created_at
      FROM scans s
      INNER JOIN patients p
        ON s.patient_id = p.id
      WHERE s.id = $1
      AND s.doctor_id = $2
      AND s.ai_status = 'completed'
      `,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    res.json({
      success: true,
      report: result.rows[0],
    });
  } catch (error) {
    console.error("Get report error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while loading report.",
    });
  }
};

// =====================================
// DOWNLOAD REPORT PDF
// =====================================

const downloadReportPDF = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        s.id AS scan_id,
        s.patient_id,
        p.full_name AS patient_name,
        p.date_of_birth,
        p.gender,
        p.phone,
        p.medical_history,
        s.scan_type,
        s.file_name,
        s.ai_prediction,
        s.ai_confidence,
        s.ai_status,
        s.status,
        s.created_at
      FROM scans s
      INNER JOIN patients p
        ON s.patient_id = p.id
      WHERE s.id = $1
      AND s.doctor_id = $2
      AND s.ai_status = 'completed'
      `,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    const report = result.rows[0];

    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
    });

    const fileName = `medical-report-${report.scan_id}.pdf`;

    res.setHeader(
      "Content-Type",
      "application/pdf"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    doc.pipe(res);

    // =====================================
    // HEADER
    // =====================================

    doc
      .fontSize(24)
      .text("Medical AI", {
        align: "center",
      });

    doc
      .moveDown(0.5)
      .fontSize(18)
      .text("Medical Imaging Report", {
        align: "center",
      });

    doc.moveDown(2);

    // =====================================
    // REPORT INFORMATION
    // =====================================

    doc
      .fontSize(14)
      .text("Report Information", {
        underline: true,
      });

    doc.moveDown(0.7);

    doc
      .fontSize(11)
      .text(`Report ID: ${report.scan_id}`);

    doc
      .text(`Scan Type: ${report.scan_type || "MRI"}`);

    doc
      .text(
        `Date: ${
          report.created_at
            ? new Date(
                report.created_at
              ).toLocaleString()
            : "N/A"
        }`
      );

    doc.moveDown(1.5);

    // =====================================
    // PATIENT INFORMATION
    // =====================================

    doc
      .fontSize(14)
      .text("Patient Information", {
        underline: true,
      });

    doc.moveDown(0.7);

    doc
      .fontSize(11)
      .text(
        `Name: ${report.patient_name || "N/A"}`
      );

    doc.text(
      `Patient ID: ${report.patient_id}`
    );

    doc.text(
      `Date of Birth: ${
        report.date_of_birth
          ? new Date(
              report.date_of_birth
            ).toLocaleDateString()
          : "N/A"
      }`
    );

    doc.text(
      `Gender: ${report.gender || "N/A"}`
    );

    doc.text(
      `Phone: ${report.phone || "N/A"}`
    );

    doc.moveDown(1.5);

    // =====================================
    // AI ANALYSIS
    // =====================================

    doc
      .fontSize(14)
      .text("AI Analysis", {
        underline: true,
      });

    doc.moveDown(0.7);

    const confidence =
      report.ai_confidence !== null &&
      report.ai_confidence !== undefined
        ? Number(
            report.ai_confidence
          ).toFixed(2)
        : "N/A";

    doc
      .fontSize(11)
      .text(
        `Prediction: ${
          report.ai_prediction || "N/A"
        }`
      );

    doc.text(
      `Confidence: ${confidence}%`
    );

    doc.text(
      `AI Status: ${
        report.ai_status || "completed"
      }`
    );

    doc.text(
      `Scan Status: ${
        report.status || "analyzed"
      }`
    );

    doc.moveDown(1.5);

    // =====================================
    // MEDICAL HISTORY
    // =====================================

    doc
      .fontSize(14)
      .text("Medical History", {
        underline: true,
      });

    doc.moveDown(0.7);

    doc
      .fontSize(11)
      .text(
        report.medical_history ||
          "No medical history available."
      );

    doc.moveDown(2);

    // =====================================
    // DISCLAIMER
    // =====================================

    doc
      .fontSize(9)
      .text(
        "Disclaimer: This report contains an automated AI analysis. The result should be reviewed and interpreted by a qualified medical professional.",
        {
          align: "left",
        }
      );

    doc.end();
  } catch (error) {
    console.error(
      "Download report PDF error:",
      error
    );

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message:
          "Server error while generating PDF.",
      });
    }
  }
};
module.exports = {
  getReports,
  getReportById,
  downloadReportPDF,
};
