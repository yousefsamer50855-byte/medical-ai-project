
const pool = require("../config/database");

const getDashboard = async (req, res) => {
  try {
    const doctorId = req.user.id;

    const patientsResult = await pool.query(
      `
      SELECT COUNT(*) AS count
      FROM patients
      WHERE doctor_id = $1
      `,
      [doctorId]
    );

    const scansResult = await pool.query(
      `
      SELECT COUNT(*) AS count
      FROM scans
      WHERE doctor_id = $1
      `,
      [doctorId]
    );

    const analyzedResult = await pool.query(
      `
      SELECT COUNT(*) AS count
      FROM scans
      WHERE doctor_id = $1
      AND ai_status = 'completed'
      `,
      [doctorId]
    );

    const processingResult = await pool.query(
      `
      SELECT COUNT(*) AS count
      FROM scans
      WHERE doctor_id = $1
      AND ai_status = 'processing'
      `,
      [doctorId]
    );

    const recentResult = await pool.query(
      `
      SELECT
        s.id,
        s.patient_id,
        s.scan_type,
        s.ai_prediction,
        s.ai_confidence,
        s.ai_status,
        s.status,
        s.created_at,
        p.full_name AS patient_name
      FROM scans s
      JOIN patients p
        ON s.patient_id = p.id
      WHERE s.doctor_id = $1
      ORDER BY s.created_at DESC
      LIMIT 5
      `,
      [doctorId]
    );

    res.json({
      success: true,

      statistics: {
        patients: Number(
          patientsResult.rows[0].count
        ),

        scans: Number(
          scansResult.rows[0].count
        ),

        analyzed: Number(
          analyzedResult.rows[0].count
        ),

        processing: Number(
          processingResult.rows[0].count
        )
      },

      recentScans: recentResult.rows
    });
  } catch (error) {
    console.error(
      "Dashboard error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Server error while loading dashboard."
    });
  }
};

module.exports = {
  getDashboard
};
