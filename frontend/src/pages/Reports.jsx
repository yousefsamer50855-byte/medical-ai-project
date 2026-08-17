
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Reports.css";

function Reports() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        // Get all patients
        const patientsResponse = await fetch(
          "http://localhost:5000/api/patients",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const patientsData =
          await patientsResponse.json();

        if (
          !patientsResponse.ok ||
          !patientsData.success
        ) {
          throw new Error(
            patientsData.message ||
              "Failed to load patients."
          );
        }

        const patients = Array.isArray(
          patientsData.patients
        )
          ? patientsData.patients
          : [];

        const allReports = [];

        // Get scans for every patient
        for (const patient of patients) {
          const scansResponse = await fetch(
            `http://localhost:5000/api/scans/patient/${patient.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const scansData =
            await scansResponse.json();

          if (
            scansResponse.ok &&
            scansData.success &&
            Array.isArray(scansData.scans)
          ) {
            scansData.scans.forEach((scan) => {
              allReports.push({
                ...scan,
                patient_name:
                  patient.full_name,
                patient_gender:
                  patient.gender,
                patient_date_of_birth:
                  patient.date_of_birth,
              });
            });
          }
        }

        allReports.sort(
          (a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
        );

        setReports(allReports);
      } catch (err) {
        console.error(
          "Reports error:",
          err
        );

        setError(
          err.message ||
            "Failed to load reports."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const getConfidence = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "N/A";
    }

    const number = Number(value);

    if (Number.isNaN(number)) {
      return "N/A";
    }

    return `${number.toFixed(2)}%`;
  };

  const getReportStatus = (scan) => {
    if (scan.ai_status === "completed") {
      return "Completed";
    }

    if (scan.ai_status === "processing") {
      return "Processing";
    }

    if (scan.ai_status === "failed") {
      return "Failed";
    }

    return "Unknown";
  };

  if (loading) {
    return (
      <div className="reports-page">
        <header className="reports-header">
          <div>
            <h1>Reports</h1>
            <p>Medical AI analysis reports</p>
          </div>
        </header>

        <main className="reports-content">
          <div className="reports-card">
            <p>Loading reports...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-page">
        <header className="reports-header">
          <div>
            <h1>Reports</h1>
            <p>Medical AI analysis reports</p>
          </div>
        </header>

        <main className="reports-content">
          <div className="reports-card">
            <div className="reports-error">
              {error}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="reports-page">

      <header className="reports-header">

        <div>
          <h1>Reports</h1>

          <p>
            Medical AI analysis reports
          </p>
        </div>

      </header>

      <main className="reports-content">

        <div className="reports-card">

          <div className="reports-top">

            <div>
              <h2>Medical Reports</h2>

              <p>
                Total reports:{" "}
                {reports.length}
              </p>
            </div>

            <button
              className="new-report-button"
              onClick={() =>
                navigate("/analysis")
              }
            >
              New Analysis
            </button>

          </div>

          {reports.length === 0 ? (

            <div className="no-reports">

              <h3>No reports available</h3>

              <p>
                Complete an MRI analysis
                to generate a report.
              </p>

            </div>

          ) : (

            <div className="reports-list">

              {reports.map((report) => {

                const confidence =
                  getConfidence(
                    report.ai_confidence
                  );

                return (
                  <div
                    className="medical-report"
                    key={report.id}
                  >

                    {/* REPORT HEADER */}

                    <div className="report-header">

                      <div>
                        <h2>
                          MRI Analysis Report
                        </h2>

                        <p>
                          Report #
                          {report.id}
                        </p>
                      </div>

                      <span
                        className={`report-status ${
                          report.ai_status ||
                          ""
                        }`}
                      >
                        {getReportStatus(
                          report
                        )}
                      </span>

                    </div>

                    {/* PATIENT */}

                    <div className="report-section">

                      <h3>
                        Patient Information
                      </h3>

                      <div className="report-grid">

                        <div>
                          <span>
                            Patient Name
                          </span>

                          <strong>
                            {report.patient_name ||
                              "N/A"}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Patient ID
                          </span>

                          <strong>
                            #{report.patient_id}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Gender
                          </span>

                          <strong>
                            {report.patient_gender ||
                              "N/A"}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Date of Birth
                          </span>

                          <strong>
                            {report.patient_date_of_birth
                              ? new Date(
                                  report.patient_date_of_birth
                                ).toLocaleDateString()
                              : "N/A"}
                          </strong>
                        </div>

                      </div>

                    </div>

                    {/* SCAN */}

                    <div className="report-section">

                      <h3>
                        Scan Information
                      </h3>

                      <div className="report-grid">

                        <div>
                          <span>
                            Scan Type
                          </span>

                          <strong>
                            {report.scan_type ||
                              "MRI"}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Scan ID
                          </span>

                          <strong>
                            #{report.id}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Analysis Date
                          </span>

                          <strong>
                            {report.created_at
                              ? new Date(
                                  report.created_at
                                ).toLocaleString()
                              : "N/A"}
                          </strong>
                        </div>

                        <div>
                          <span>
                            File
                          </span>

                          <strong>
                            {report.file_name ||
                              "N/A"}
                          </strong>
                        </div>

                      </div>

                    </div>

                    {/* AI RESULT */}

                    <div className="report-section ai-result-section">

                      <h3>
                        AI Analysis Result
                      </h3>

                      <div className="ai-result">

                        <div>
                          <span>
                            Prediction
                          </span>

                          <strong className="prediction">
                            {report.ai_prediction ||
                              "N/A"}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Confidence
                          </span>

                          <strong>
                            {confidence}
                          </strong>
                        </div>

                      </div>

                    </div>

                    {/* NOTE */}

                    <div className="report-note">

                      <strong>
                        Important:
                      </strong>

                      <p>
                        This AI result is an
                        automated preliminary
                        analysis and should not
                        be considered a final
                        medical diagnosis.
                        A qualified medical
                        professional should
                        review the MRI image
                        and clinical information.
                      </p>

                    </div>

                    {/* ACTIONS */}

                   <div className="report-actions">

  <button
    type="button"
    onClick={() =>
      navigate(`/reports/${report.id}`)
    }
  >
    View Report
  </button>

  <button
    type="button"
    onClick={() =>
      navigate(`/patients/${report.patient_id}`)
    }
  >
    View Patient
  </button>

</div>

                  </div>
                );
              })}

            </div>

          )}

        </div>

      </main>

    </div>
  );
}

export default Reports;
