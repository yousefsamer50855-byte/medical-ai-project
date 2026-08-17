import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../PatientDetails.css";

function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [scans, setScans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        // Get patient
        const patientResponse = await fetch(
          `http://localhost:5000/api/patients/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const patientData = await patientResponse.json();

        if (
          !patientResponse.ok ||
          !patientData.success
        ) {
          throw new Error(
            patientData.message ||
              "Failed to load patient."
          );
        }

        setPatient(patientData.patient);

        // Get patient scans
        const scansResponse = await fetch(
          `http://localhost:5000/api/scans/patient/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const scansData = await scansResponse.json();

        if (
          !scansResponse.ok ||
          !scansData.success
        ) {
          throw new Error(
            scansData.message ||
              "Failed to load scans."
          );
        }

        setScans(
          Array.isArray(scansData.scans)
            ? scansData.scans
            : []
        );

      } catch (err) {
        console.error(
          "Patient details error:",
          err
        );

        setError(
          err.message ||
            "Failed to load patient details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]);

  if (loading) {
    return (
      <div className="patient-details-page">
        <main className="patient-details-content">
          <div className="patient-info-card">
            <p>Loading patient...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-details-page">
        <main className="patient-details-content">
          <div className="patient-info-card">
            <p style={{ color: "red" }}>
              {error}
            </p>

            <button
              onClick={() =>
                navigate("/patients")
              }
            >
              Back to Patients
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!patient) {
    return null;
  }

  return (
    <div className="patient-details-page">

      {/* HEADER */}

      <header className="patient-details-header">

        <div>
          <h1>{patient.full_name}</h1>

          <p>
            Patient #{patient.id}
          </p>
        </div>

        <button
          onClick={() =>
            navigate("/patients")
          }
        >
          Back to Patients
        </button>

      </header>

      <main className="patient-details-content">

        {/* PATIENT INFORMATION */}

        <section className="patient-info-card">

          <h2>Patient Information</h2>

          <div className="patient-info-grid">

            <div>
              <span>Full Name</span>

              <strong>
                {patient.full_name}
              </strong>
            </div>

            <div>
              <span>Patient ID</span>

              <strong>
                #{patient.id}
              </strong>
            </div>

            <div>
              <span>Gender</span>

              <strong>
                {patient.gender || "N/A"}
              </strong>
            </div>

            <div>
              <span>Date of Birth</span>

              <strong>
                {patient.date_of_birth
                  ? new Date(
                      patient.date_of_birth
                    ).toLocaleDateString()
                  : "N/A"}
              </strong>
            </div>

            <div>
              <span>Phone</span>

              <strong>
                {patient.phone || "N/A"}
              </strong>
            </div>

            <div>
              <span>Created</span>

              <strong>
                {patient.created_at
                  ? new Date(
                      patient.created_at
                    ).toLocaleDateString()
                  : "N/A"}
              </strong>
            </div>

          </div>

          <div className="medical-history">

            <span>
              Medical History
            </span>

            <p>
              {patient.medical_history ||
                "No medical history available."}
            </p>

          </div>

        </section>

        {/* SCANS */}

        <section className="patient-info-card">

          <div className="section-title">

            <div>
              <h2>Medical Scans</h2>

              <p>
                Total scans: {scans.length}
              </p>
            </div>

            <button
              onClick={() =>
                navigate("/analysis")
              }
            >
              New Analysis
            </button>

          </div>

          {scans.length === 0 ? (

            <div className="no-scans">

              <h3>No scans yet</h3>

              <p>
                Upload an MRI scan to analyze
                this patient.
              </p>

            </div>

          ) : (

            <div className="scan-list">

              {scans.map((scan) => {

                const confidence =
                  scan.ai_confidence !== null &&
                  scan.ai_confidence !== undefined
                    ? Number(
                        scan.ai_confidence
                      ).toFixed(2)
                    : null;

                const aiStatus =
                  scan.ai_status || "unknown";

                return (
                  <div
                    className="scan-item"
                    key={scan.id}
                  >

                    <div>
                      <h3>
                        MRI Scan #{scan.id}
                      </h3>

                      <p>
                        Type:{" "}
                        {scan.scan_type || "MRI"}
                      </p>

                      <p>
                        Date:{" "}
                        {scan.created_at
                          ? new Date(
                              scan.created_at
                            ).toLocaleString()
                          : "N/A"}
                      </p>
                    </div>

                    <div className="scan-result">

                      <span>
                        AI Prediction
                      </span>

                      <strong>
                        {scan.ai_prediction ||
                          "Pending"}
                      </strong>

                      {confidence !== null && (
                        <small>
                          Confidence:{" "}
                          {confidence}%
                        </small>
                      )}

                    </div>

                    <div>
                      <span
                        className={`scan-status ${aiStatus}`}
                      >
                        {aiStatus}
                      </span>
                    </div>

                  </div>
                );
              })}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default PatientDetails;