const express = require("express");

const {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient
} = require("../controllers/patientController");

const authenticate = require("../middleware/authMiddleware");


const router = express.Router();


// =====================================
// PATIENT ROUTES
// =====================================


// Create patient

router.post(
  "/",
  authenticate,
  createPatient
);


// Get all patients

router.get(
  "/",
  authenticate,
  getPatients
);


// Get one patient

router.get(
  "/:id",
  authenticate,
  getPatientById
);


// Update patient

router.put(
  "/:id",
  authenticate,
  updatePatient
);


// Delete patient

router.delete(
  "/:id",
  authenticate,
  deletePatient
);


module.exports = router;