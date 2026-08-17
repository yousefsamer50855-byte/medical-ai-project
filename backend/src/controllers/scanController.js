const pool = require("../config/database");

const axios = require("axios");

const FormData = require("form-data");

const fs = require("fs");


// =====================================
// AI SERVICE
// =====================================

const AI_SERVICE_URL = "http://localhost:8000";


// =====================================
// UPLOAD SCAN
// =====================================

const uploadScan = async (req, res) => {

  let scanId = null;

  try {

    const { patient_id, scan_type } = req.body;


    // =====================================
    // CHECK IMAGE
    // =====================================

    if (!req.file) {

      return res.status(400).json({

        success: false,

        message: "Scan image is required."

      });

    }


    // =====================================
    // CHECK PATIENT ID
    // =====================================

    if (!patient_id) {

      return res.status(400).json({

        success: false,

        message: "Patient ID is required."

      });

    }


    // =====================================
    // CHECK PATIENT BELONGS TO DOCTOR
    // =====================================

    const patientResult = await pool.query(
      `
      SELECT id
      FROM patients
      WHERE id = $1
      AND doctor_id = $2
      `,
      [
        patient_id,
        req.user.id
      ]
    );


    if (patientResult.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Patient not found."

      });

    }


    // =====================================
    // SAVE SCAN
    // =====================================

    const result = await pool.query(
      `
      INSERT INTO scans
      (
        patient_id,
        doctor_id,
        file_name,
        file_path,
        file_type,
        file_size,
        scan_type,
        status,
        ai_status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
      `,
      [
        patient_id,
        req.user.id,
        req.file.filename,
        req.file.path,
        req.file.mimetype,
        req.file.size,
        scan_type || "mri",
        "uploaded",
        "processing"
      ]
    );


    scanId = result.rows[0].id;


    // =====================================
    // SEND IMAGE TO AI SERVICE
    // =====================================

    const form = new FormData();


    form.append(
      "image",
      fs.createReadStream(req.file.path)
    );


    console.log(
      "Sending scan to Medical AI Service..."
    );


    const aiResponse = await axios.post(

      `${AI_SERVICE_URL}/predict`,

      form,

      {

        headers: {

          ...form.getHeaders()

        },

        maxContentLength: Infinity,

        maxBodyLength: Infinity,

        timeout: 120000

      }

    );


    // =====================================
    // AI RESULT
    // =====================================

    const aiData = aiResponse.data;


    console.log(
      "AI Response:",
      aiData
    );


    if (!aiData.success) {

      throw new Error(
        aiData.message || "AI prediction failed."
      );

    }


    // =====================================
    // UPDATE SCAN WITH AI RESULT
    // =====================================

    const updatedScan = await pool.query(
      `
      UPDATE scans
      SET
        ai_prediction = $1,
        ai_confidence = $2,
        ai_status = $3,
        status = $4
      WHERE id = $5
      RETURNING *
      `,
      [
        aiData.prediction,

        aiData.confidence,

        "completed",

        "analyzed",

        scanId

      ]
    );


    // =====================================
    // RETURN RESULT
    // =====================================

    return res.status(201).json({

      success: true,

      message: "Scan uploaded and analyzed successfully.",

      scan: updatedScan.rows[0]

    });


  } catch (error) {

    console.error(
      "Upload scan / AI error:",
      error.message
    );


    // =====================================
    // UPDATE AI STATUS IF SCAN EXISTS
    // =====================================

    if (scanId) {

      try {

        await pool.query(
          `
          UPDATE scans
          SET
            ai_status = $1
          WHERE id = $2
          `,
          [
            "failed",
            scanId
          ]
        );

      } catch (dbError) {

        console.error(
          "Failed to update AI status:",
          dbError.message
        );

      }

    }


    return res.status(500).json({

      success: false,

      message: "Server error while uploading or analyzing scan."

    });

  }

};


// =====================================
// GET PATIENT SCANS
// =====================================

const getPatientScans = async (req, res) => {

  try {

    const { patient_id } = req.params;


    const patientResult = await pool.query(
      `
      SELECT id
      FROM patients
      WHERE id = $1
      AND doctor_id = $2
      `,
      [
        patient_id,
        req.user.id
      ]
    );


    if (patientResult.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Patient not found."

      });

    }


    const result = await pool.query(
      `
      SELECT *
      FROM scans
      WHERE patient_id = $1
      AND doctor_id = $2
      ORDER BY created_at DESC
      `,
      [
        patient_id,
        req.user.id
      ]
    );


    res.json({

      success: true,

      count: result.rows.length,

      scans: result.rows

    });


  } catch (error) {

    console.error(
      "Get scans error:",
      error
    );


    res.status(500).json({

      success: false,

      message: "Server error while fetching scans."

    });

  }

};


// =====================================
// GET SCAN BY ID
// =====================================

const getScanById = async (req, res) => {

  try {

    const { id } = req.params;


    const result = await pool.query(
      `
      SELECT
        s.*,
        p.full_name AS patient_name
      FROM scans s
      JOIN patients p
        ON s.patient_id = p.id
      WHERE s.id = $1
      AND s.doctor_id = $2
      `,
      [
        id,
        req.user.id
      ]
    );


    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Scan not found."

      });

    }


    res.json({

      success: true,

      scan: result.rows[0]

    });


  } catch (error) {

    console.error(
      "Get scan error:",
      error
    );


    res.status(500).json({

      success: false,

      message: "Server error while fetching scan."

    });

  }

};


// =====================================
// GET SCAN IMAGE
// =====================================

const getScanImage = async (req, res) => {

  try {

    const { id } = req.params;


    const result = await pool.query(
      `
      SELECT file_path, file_type
      FROM scans
      WHERE id = $1
      AND doctor_id = $2
      `,
      [
        id,
        req.user.id
      ]
    );


    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Scan not found."

      });

    }


    const scan = result.rows[0];


    res.type(scan.file_type);

    res.sendFile(
      require("path").resolve(
        scan.file_path
      )
    );


  } catch (error) {

    console.error(
      "Get scan image error:",
      error
    );


    res.status(500).json({

      success: false,

      message: "Server error while loading scan image."

    });

  }

};


// =====================================
// DELETE SCAN
// =====================================

const deleteScan = async (req, res) => {

  try {

    const { id } = req.params;


    const result = await pool.query(
      `
      DELETE FROM scans
      WHERE id = $1
      AND doctor_id = $2
      RETURNING file_path
      `,
      [
        id,
        req.user.id
      ]
    );


    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Scan not found."

      });

    }


    const filePath = result.rows[0].file_path;


    if (fs.existsSync(filePath)) {

      fs.unlinkSync(filePath);

    }


    res.json({

      success: true,

      message: "Scan deleted successfully."

    });


  } catch (error) {

    console.error(
      "Delete scan error:",
      error
    );


    res.status(500).json({

      success: false,

      message: "Server error while deleting scan."

    });

  }

};


// =====================================
// EXPORT
// =====================================

module.exports = {

  uploadScan,

  getPatientScans,

  getScanById,

  getScanImage,

  deleteScan

};