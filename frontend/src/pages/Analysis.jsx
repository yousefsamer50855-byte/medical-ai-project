import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Analysis.css";

function Analysis() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [loadingPatients, setLoadingPatients] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // ===============================
  // LOAD PATIENTS
  // ===============================

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/patients",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load patients."
          );
        }

        setPatients(
          Array.isArray(data.patients)
            ? data.patients
            : []
        );
      } catch (err) {
        console.error("Load patients error:", err);

        setError(
          err.message || "Failed to load patients."
        );
      } finally {
        setLoadingPatients(false);
      }
    };

    fetchPatients();
  }, [navigate]);

  // ===============================
  // SELECT IMAGE
  // ===============================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setResult(null);

    if (!file) {
      setImage(null);
      setPreviewUrl("");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Please select a JPG, JPEG, or PNG image."
      );

      event.target.value = "";
      setImage(null);
      setPreviewUrl("");

      return;
    }

    setImage(file);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  // ===============================
  // ANALYZE MRI
  // ===============================

  const handleAnalyze = async () => {
    setError("");
    setResult(null);

    if (!patientId) {
      setError("Please select a patient.");
      return;
    }

    if (!image) {
      setError("Please select an MRI image.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    try {
      setAnalyzing(true);

      const formData = new FormData();

      formData.append("patient_id", patientId);
      formData.append("scan_type", "mri");
      formData.append("scan", image);

      const response = await fetch(
        "http://localhost:5000/api/scans/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to upload or analyze MRI."
        );
      }

      setResult(data.scan);
    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err.message ||
          "Failed to upload or analyze MRI."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // ===============================
  // LOADING
  // ===============================

  if (loadingPatients) {
    return (
      <div className="analysis-page">
        <header className="analysis-header">
          <div>
            <h1>New Analysis</h1>
            <p>AI Brain MRI Analysis</p>
          </div>
        </header>

        <main className="analysis-content">
          <div className="analysis-card">
            <p className="loading-text">
              Loading patients...
            </p>
          </div>
        </main>
      </div>
    );
  }

  // ===============================
  // PAGE
  // ===============================

  return (
    <div className="analysis-page">
      <header className="analysis-header">
        <div>
          <h1>New Analysis</h1>
          <p>AI Brain MRI Analysis</p>
        </div>
      </header>

      <main className="analysis-content">
        <div className="analysis-card">

          <h2>Patient Information</h2>

          {error && (
            <div className="analysis-error">
              {error}
            </div>
          )}

          {/* PATIENT */}

          <div className="form-group">
            <label htmlFor="patient">
              Select Patient
            </label>

            <select
              id="patient"
              value={patientId}
              onChange={(event) => {
                setPatientId(event.target.value);
                setResult(null);
                setError("");
              }}
              disabled={analyzing}
            >
              <option value="">
                Select a patient
              </option>

              {patients.map((patient) => (
                <option
                  key={patient.id}
                  value={patient.id}
                >
                  {patient.full_name} - Patient #
                  {patient.id}
                </option>
              ))}
            </select>
          </div>

          {/* NO PATIENTS */}

          {patients.length === 0 && (
            <div className="no-patients">
              <p>
                No patients found.
              </p>

              <button
                type="button"
                onClick={() => navigate("/patients")}
              >
                Add Patient
              </button>
            </div>
          )}

          {/* SELECTED PATIENT */}

          {patientId && (
            <div className="selected-patient">
              {(() => {
                const patient = patients.find(
                  (item) =>
                    String(item.id) ===
                    String(patientId)
                );

                if (!patient) {
                  return null;
                }

                return (
                  <>
                    <h3>
                      {patient.full_name}
                    </h3>

                    <p>
                      Gender:{" "}
                      {patient.gender || "N/A"}
                    </p>

                    <p>
                      Phone:{" "}
                      {patient.phone || "N/A"}
                    </p>
                  </>
                );
              })()}
            </div>
          )}

          {/* UPLOAD */}

          <h2 className="upload-title">
            Upload Brain MRI
          </h2>

          <div className="upload-area">
            <input
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleImageChange}
              disabled={analyzing}
            />

            <p>
              Select a brain MRI image
            </p>

            <span>
              Supported formats: JPG, JPEG, PNG
            </span>
          </div>

          {/* PREVIEW */}

          {image && previewUrl && (
            <div className="image-preview">
              <h3>Image Preview</h3>

              <img
                src={previewUrl}
                alt="MRI Preview"
              />

              <p>{image.name}</p>
            </div>
          )}

          {/* ANALYZE */}

          <button
            type="button"
            className="analyze-button"
            disabled={
              !image ||
              !patientId ||
              analyzing ||
              patients.length === 0
            }
            onClick={handleAnalyze}
          >
            {analyzing
              ? "Analyzing MRI..."
              : "Analyze MRI"}
          </button>

          {/* RESULT */}

          {result && (
            <div className="analysis-result">

              <h2>Analysis Complete</h2>

              <div className="result-grid">

                <div className="result-item">
                  <span>
                    Prediction
                  </span>

                  <strong>
                    {result.ai_prediction ||
                      "N/A"}
                  </strong>
                </div>

                <div className="result-item">
                  <span>
                    Confidence
                  </span>

                  <strong>
                    {result.ai_confidence !==
                      null &&
                    result.ai_confidence !==
                      undefined
                      ? `${Number(
                          result.ai_confidence
                        ).toFixed(2)}%`
                      : "N/A"}
                  </strong>
                </div>

                <div className="result-item">
                  <span>
                    Status
                  </span>

                  <strong>
                    {result.status ||
                      "analyzed"}
                  </strong>
                </div>

              </div>

              <button
                type="button"
                className="view-results-button"
                onClick={() =>
                  navigate("/results")
                }
              >
                View All Results
              </button>

            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default Analysis;