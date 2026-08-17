import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [statistics, setStatistics] = useState({
    patients: 0,
    scans: 0,
    analyzed: 0,
    processing: 0,
  });

  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/dashboard",
          {
            method: "GET",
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
            data.message || "Failed to load dashboard."
          );
        }

        setStatistics({
          patients: Number(data.statistics?.patients || 0),
          scans: Number(data.statistics?.scans || 0),
          analyzed: Number(data.statistics?.analyzed || 0),
          processing: Number(data.statistics?.processing || 0),
        });

        setRecentScans(
          Array.isArray(data.recentScans)
            ? data.recentScans
            : []
        );
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(
          err.message || "Failed to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <div>
            <h1>Medical AI</h1>
            <p>Medical Imaging Dashboard</p>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="dashboard-card">
            <h3>Loading Dashboard...</h3>
            <p>Please wait.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard">

      <header className="dashboard-header">

        <div>
          <h1>Medical AI</h1>
          <p>Medical Imaging Dashboard</p>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>

      <main className="dashboard-content">

        <div className="welcome-section">
          <h2>Welcome, Doctor 👋</h2>

          <p>
            Analyze medical images using Artificial
            Intelligence.
          </p>
        </div>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* Statistics */}

        <div className="dashboard-stats">

          <div className="stat-card">
            <h3>Total Patients</h3>
            <strong>{statistics.patients}</strong>
          </div>

          <div className="stat-card">
            <h3>Total Scans</h3>
            <strong>{statistics.scans}</strong>
          </div>

          <div className="stat-card">
            <h3>Analyzed</h3>
            <strong>{statistics.analyzed}</strong>
          </div>

          <div className="stat-card">
            <h3>Processing</h3>
            <strong>{statistics.processing}</strong>
          </div>

        </div>

        {/* Main Actions */}

        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>New Analysis</h3>

            <p>
              Upload a brain MRI image and start AI
              analysis.
            </p>

            <button
              onClick={() => navigate("/analysis")}
            >
              Start Analysis
            </button>
          </div>

          <div className="dashboard-card">
            <h3>Patients</h3>

            <p>
              Manage and view patient information.
            </p>

            <button
              onClick={() => navigate("/patients")}
            >
              View Patients
            </button>
          </div>

          <div className="dashboard-card">
            <h3>Analysis History</h3>

            <p>
              View previous medical image analyses.
            </p>

            <button
              onClick={() => navigate("/history")}
            >
              View History
            </button>
          </div>

          <div className="dashboard-card">
            <h3>Reports</h3>

            <p>
              View generated medical reports.
            </p>

            <button
              onClick={() => navigate("/reports")}
            >
              View Reports
            </button>
          </div>

        </div>

        {/* Recent Scans */}

        <div className="recent-scans">

          <div className="recent-scans-header">
            <h2>Recent Analyses</h2>

            <button
              onClick={() => navigate("/results")}
            >
              View All
            </button>
          </div>

          {recentScans.length === 0 ? (

            <div className="no-recent-scans">
              <p>No analyses found yet.</p>

              <button
                onClick={() => navigate("/analysis")}
              >
                Start Your First Analysis
              </button>
            </div>

          ) : (

            <div className="recent-scans-list">

              {recentScans.map((scan) => {

                const confidence =
                  scan.ai_confidence !== null &&
                  scan.ai_confidence !== undefined
                    ? Number(scan.ai_confidence).toFixed(2)
                    : null;

                return (
                  <div
                    className="recent-scan"
                    key={scan.id}
                  >

                    <div>
                      <h3>
                        {scan.patient_name ||
                          `Patient #${scan.patient_id}`}
                      </h3>

                      <p>
                        Scan #{scan.id} •{" "}
                        {scan.scan_type || "MRI"}
                      </p>
                    </div>

                    <div>
                      <strong>
                        {scan.ai_prediction || "Processing"}
                      </strong>

                      {confidence !== null && (
                        <p>
                          Confidence: {confidence}%
                        </p>
                      )}
                    </div>

                    <span
                      className={`scan-status ${
                        scan.ai_status || "unknown"
                      }`}
                    >
                      {scan.ai_status || "unknown"}
                    </span>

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

export default Dashboard;