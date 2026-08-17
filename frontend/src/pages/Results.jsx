import { useEffect, useState } from "react";
import "../Results.css";

function Results() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/scans/patient/1",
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
            data.message || "Failed to load results."
          );
        }

        setScans(
          Array.isArray(data.scans)
            ? data.scans
            : []
        );
      } catch (err) {
        console.error("Results error:", err);

        setError(
          err.message || "Failed to load results."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchScans();
  }, []);

  if (loading) {
    return (
      <div className="results-page">
        <header className="results-header">
          <div>
            <h1>Results</h1>
            <p>AI Brain MRI Analysis Results</p>
          </div>
        </header>

        <main className="results-content">
          <div className="results-card">
            <p>Loading results...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="results-page">
        <header className="results-header">
          <div>
            <h1>Results</h1>
            <p>AI Brain MRI Analysis Results</p>
          </div>
        </header>

        <main className="results-content">
          <div className="results-card">
            <div className="results-error">
              {error}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="results-page">

      <header className="results-header">
        <div>
          <h1>Results</h1>
          <p>AI Brain MRI Analysis Results</p>
        </div>
      </header>

      <main className="results-content">

        <div className="results-card">

          <div className="results-top">
            <div>
              <h2>Analysis Results</h2>

              <p>
                Total scans: {scans.length}
              </p>
            </div>
          </div>

          {scans.length === 0 ? (

            <div className="no-results">

              <h3>No analysis results</h3>

              <p>
                Upload and analyze an MRI scan
                to see the result here.
              </p>

            </div>

          ) : (

            <div className="results-list">

              {scans.map((scan) => {

                let confidence = null;

                if (
                  scan.ai_confidence !== null &&
                  scan.ai_confidence !== undefined &&
                  scan.ai_confidence !== ""
                ) {
                  confidence = Number(
                    scan.ai_confidence
                  ).toFixed(2);
                }

                return (
                  <div
                    className="result-card"
                    key={scan.id}
                  >

                    <div className="result-card-header">

                      <div>
                        <h3>
                          Scan #{scan.id}
                        </h3>

                        <p>
                          Patient ID:{" "}
                          {scan.patient_id}
                        </p>
                      </div>

                      <span
                        className={`status ${
                          scan.ai_status || "unknown"
                        }`}
                      >
                        {scan.ai_status || "unknown"}
                      </span>

                    </div>

                    <div className="result-details">

                      <div className="result-detail">

                        <span>
                          Prediction
                        </span>

                        <strong>
                          {scan.ai_prediction ||
                            "N/A"}
                        </strong>

                      </div>

                      <div className="result-detail">

                        <span>
                          Confidence
                        </span>

                        <strong>
                          {confidence !== null
                            ? `${confidence}%`
                            : "N/A"}
                        </strong>

                      </div>

                      <div className="result-detail">

                        <span>
                          Scan Type
                        </span>

                        <strong>
                          {scan.scan_type ||
                            "MRI"}
                        </strong>

                      </div>

                      <div className="result-detail">

                        <span>
                          Status
                        </span>

                        <strong>
                          {scan.status ||
                            "N/A"}
                        </strong>

                      </div>

                    </div>

                    <div className="result-date">

                      {scan.created_at
                        ? new Date(
                            scan.created_at
                          ).toLocaleString()
                        : "Unknown date"}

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

export default Results;

