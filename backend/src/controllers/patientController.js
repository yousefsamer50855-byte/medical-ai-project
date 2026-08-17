const pool = require("../config/database");


// =====================================
// CREATE PATIENT
// =====================================

const createPatient = async (req, res) => {

  try {

    const {
      full_name,
      date_of_birth,
      gender,
      phone,
      medical_history
    } = req.body;


    // Validate

    if (!full_name) {

      return res.status(400).json({
        success: false,
        message: "Patient name is required."
      });

    }


    // Create patient

    const result = await pool.query(
      `
      INSERT INTO patients
      (
        doctor_id,
        full_name,
        date_of_birth,
        gender,
        phone,
        medical_history
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [
        req.user.id,
        full_name,
        date_of_birth || null,
        gender || null,
        phone || null,
        medical_history || null
      ]
    );


    res.status(201).json({

      success: true,

      message: "Patient created successfully.",

      patient: result.rows[0]

    });


  } catch (error) {

    console.error("Create patient error:", error);

    res.status(500).json({

      success: false,

      message: "Server error while creating patient."

    });

  }

};


// =====================================
// GET ALL PATIENTS
// =====================================

const getPatients = async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT *
      FROM patients
      WHERE doctor_id = $1
      ORDER BY created_at DESC
      `,
      [req.user.id]
    );


    res.json({

      success: true,

      count: result.rows.length,

      patients: result.rows

    });


  } catch (error) {

    console.error("Get patients error:", error);

    res.status(500).json({

      success: false,

      message: "Server error while fetching patients."

    });

  }

};


// =====================================
// GET ONE PATIENT
// =====================================

const getPatientById = async (req, res) => {

  try {

    const { id } = req.params;


    const result = await pool.query(
      `
      SELECT *
      FROM patients
      WHERE id = $1
      AND doctor_id = $2
      `,
      [id, req.user.id]
    );


    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Patient not found."

      });

    }


    res.json({

      success: true,

      patient: result.rows[0]

    });


  } catch (error) {

    console.error("Get patient error:", error);

    res.status(500).json({

      success: false,

      message: "Server error while fetching patient."

    });

  }

};


// =====================================
// UPDATE PATIENT
// =====================================

const updatePatient = async (req, res) => {

  try {

    const { id } = req.params;

    const {
      full_name,
      date_of_birth,
      gender,
      phone,
      medical_history
    } = req.body;


    const result = await pool.query(
      `
      UPDATE patients
      SET
        full_name = $1,
        date_of_birth = $2,
        gender = $3,
        phone = $4,
        medical_history = $5,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6
      AND doctor_id = $7
      RETURNING *
      `,
      [
        full_name,
        date_of_birth || null,
        gender || null,
        phone || null,
        medical_history || null,
        id,
        req.user.id
      ]
    );


    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Patient not found."

      });

    }


    res.json({

      success: true,

      message: "Patient updated successfully.",

      patient: result.rows[0]

    });


  } catch (error) {

    console.error("Update patient error:", error);

    res.status(500).json({

      success: false,

      message: "Server error while updating patient."

    });

  }

};


// =====================================
// DELETE PATIENT
// =====================================

const deletePatient = async (req, res) => {

  try {

    const { id } = req.params;


    const result = await pool.query(
      `
      DELETE FROM patients
      WHERE id = $1
      AND doctor_id = $2
      RETURNING *
      `,
      [id, req.user.id]
    );


    if (result.rows.length === 0) {

      return res.status(404).json({

        success: false,

        message: "Patient not found."

      });

    }


    res.json({

      success: true,

      message: "Patient deleted successfully."

    });


  } catch (error) {

    console.error("Delete patient error:", error);

    res.status(500).json({

      success: false,

      message: "Server error while deleting patient."

    });

  }

};


module.exports = {

  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient

};