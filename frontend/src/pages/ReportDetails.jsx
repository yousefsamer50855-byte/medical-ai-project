
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../ReportDetails.css";

function ReportDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `http://localhost:5000/api/reports/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load report."
          );
        }

        setReport(data.report);
      } catch (err) {
        console.error("Report error:", err);
        setError(
          err.message || "Failed to load report."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  const handleDownloadPDF = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("You are not logged in.");
        return;
      }

      setDownloading(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/reports/${id}/pdf`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        let message = "Failed to download PDF.";

        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          // Response was not JSON.
        }

        throw new Error(message);
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = `medical-report-${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF error:", err);

      setError(
        err.message || "Failed to download PDF."
      );
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="report-details-page">
        <header className="report-details-header">
          <h1>Report Details</h1>
          <p>Medical AI Report</p>
        </header>

        <main className="report-details-content">
          <div className="report-details-card">
            <p>Loading report...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="report-details-page">
        <header className="report-details-header">
          <h1>Report Details</h1>
          <p>Medical AI Report</p>
        </header>

        <main className="report-details-content">
          <div className="report-details-card">
            <div className="report-error">
              {error}
            </div>

            <button
              className="back-button"
              onClick={() => navigate("/reports")}
            >
              Back to Reports
            </button>
          </div>
        </main>
      </div>
    );
  }

  const confidence =
    report?.ai_confidence !== null &&
    report?.ai_confidence !== undefined
      ? Number(report.ai_confidence).toFixed(2)
      : "N/A";

  return (
    <div className="report-details-page">
      <header className="report-details-header">
        <div>
          <h1>Report Details</h1>
          <p>Medical AI Analysis Report</p>
        </div>
      </header>

      <main className="report-details-content">
        <div className="report-details-card">

          <div className="report-actions">
            <button
              className="back-button"
              onClick={() => navigate("/reports")}
            >
              Back to Reports
            </button>

            <button
              className="pdf-button"
              onClick={handleDownloadPDF}
              disabled={downloading}
            >
              {downloading
                ? "Generating PDF..."
                : "Download PDF"}
            </button>
          </div>

          {error && (
            <div className="report-error">
              {error}
            </div>
          )}

          <section className="report-section">
            <h2>Report Information</h2>

            <div className="report-grid">
              <div>
                <span>Report ID</span>
                <strong>
                  #{report?.id || report?.scan_id || id}
                </strong>
              </div>

              <div>
                <span>Scan Type</span>
                <strong>
                  {report?.scan_type || "MRI"}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>
                  {report?.status ||
                    report?.ai_status ||
                    "N/A"}
                </strong>
              </div>

              <div>
                <span>Date</span>
                <strong>
                  {report?.created_at
                    ? new Date(
                        report.created_at
                      ).toLocaleString()
                    : "N/A"}
                </strong>
              </div>
            </div>
          </section>

          <section className="report-section">
            <h2>Patient Information</h2>

            <div className="report-grid">
              <div>
                <span>Patient Name</span>
                <strong>
                  {report?.patient_name ||
                    report?.full_name ||
                    "N/A"}
                </strong>
              </div>

              <div>
                <span>Patient ID</span>
                <strong>
                  {report?.patient_id || "N/A"}
                </strong>
              </div>

              <div>
                <span>Gender</span>
                <strong>
                  {report?.gender || "N/A"}
                </strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>
                  {report?.phone || "N/A"}
                </strong>
              </div>
            </div>
          </section>

          <section className="report-section ai-section">
            <h2>AI Analysis</h2>

            <div className="analysis-result-grid">

              <div className="analysis-result-item">
                <span>Prediction</span>

                <strong>
                  {report?.ai_prediction || "N/A"}
                </strong>
              </div>

              <div className="analysis-result-item">
                <span>Confidence</span>

                <strong>
                  {confidence !== "N/A"
                    ? `${confidence}%`
                    : "N/A"}
                </strong>
              </div>

              <div className="analysis-result-item">
                <span>AI Status</span>

                <strong>
                  {report?.ai_status || "N/A"}
                </strong>
              </div>
            </div>
          </section>

          <section className="report-section">
            <h2>Medical History</h2>

            <p className="medical-history">
              {report?.medical_history ||
                "No medical history available."}
            </p>
          </section>

          <div className="report-disclaimer">
            This report contains an automated AI
            analysis. The result should be reviewed
            and interpreted by a qualified medical
            professional.
          </div>

        </div>
      </main>
    </div>
  );
}

export default ReportDetails;
