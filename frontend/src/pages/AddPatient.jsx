
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../AddPatient.css";

function AddPatient() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    medical_history: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.full_name.trim()) {
      setError("Patient name is required.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("You are not logged in.");
        return;
      }

      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/patients",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            full_name: form.full_name,
            date_of_birth: form.date_of_birth || null,
            gender: form.gender || null,
            phone: form.phone || null,
            medical_history:
              form.medical_history || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to create patient."
        );
      }

      setSuccess("Patient created successfully.");

      setTimeout(() => {
        navigate(`/patients/${data.patient.id}`);
      }, 800);

    } catch (err) {
      console.error("Add patient error:", err);

      setError(
        err.message || "Failed to create patient."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-patient-page">

      <header className="add-patient-header">
        <div>
          <h1>Add Patient</h1>
          <p>Create a new patient record</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/patients")}
        >
          Back to Patients
        </button>
      </header>

      <main className="add-patient-content">

        <div className="add-patient-card">

          <h2>Patient Information</h2>

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          {success && (
            <div className="form-success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label>Full Name *</label>

              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter patient full name"
              />
            </div>

            <div className="form-group">
              <label>Date of Birth</label>

              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Gender</label>

              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">
                  Select gender
                </option>

                <option value="male">
                  Male
                </option>

                <option value="female">
                  Female
                </option>
              </select>
            </div>

            <div className="form-group">
              <label>Phone</label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="form-group">
              <label>Medical History</label>

              <textarea
                name="medical_history"
                value={form.medical_history}
                onChange={handleChange}
                placeholder="Enter medical history"
                rows="5"
              />
            </div>

            <div className="form-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={() => navigate("/patients")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-button"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : "Save Patient"}
              </button>

            </div>

          </form>

        </div>

      </main>

    </div>
  );
}

export default AddPatient;