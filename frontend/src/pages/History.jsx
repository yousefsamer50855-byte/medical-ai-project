
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../History.css";

function History() {
  const navigate = useNavigate();

  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        /*
          We don't have a route that returns all scans,
          so first get all patients, then get scans
          for every patient.
        */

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

        const allScans = [];

        for (const patient of patients) {
          const response = await fetch(
            `http://localhost:5000/api/scans/patient/${patient.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const data = await response.json();

          if (
            response.ok &&
            data.success &&
            Array.isArray(data.scans)
          ) {
            data.scans.forEach((scan) => {
              allScans.push({
                ...scan,
                patient_name:
                  patient.full_name,
              });
            });
          }
        }

        allScans.sort(
          (a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
        );

        setScans(allScans);

      } catch (err) {
        console.error(
          "History error:",
          err
        );

        setError(
          err.message ||
            "Failed to load history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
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

  const getStatusClass = (status) => {
    if (status === "completed") {
      return "history-status completed";
    }

    if (status === "failed") {
      return "history-status failed";
    }

    if (status === "processing") {
      return "history-status processing";
    }

    return "history-status";
  };

  if (loading) {
    return (
      <div className="history-page">

        <header className="history-header">
          <div>
            <h1>History</h1>
            <p>Previous AI scan analyses</p>
          </div>
        </header>

        <main className="history-content">
          <div className="history-card">
            <p>Loading history...</p>
          </div>
        </main>

      </div>
    );
  }

  if (error) {
    return (
      <div className="history-page">

        <header className="history-header">
          <div>
            <h1>History</h1>
            <p>Previous AI scan analyses</p>
          </div>
        </header>

        <main className="history-content">

          <div className="history-card">

            <div className="history-error">
              {error}
            </div>

          </div>

        </main>

      </div>
    );
  }

  return (
    <div className="history-page">

      <header className="history-header">

        <div>
          <h1>History</h1>

          <p>
            Previous AI scan analyses
          </p>
        </div>

      </header>

      <main className="history-content">

        <div className="history-card">

          <div className="history-top">

            <div>
              <h2>Analysis History</h2>

              <p>
                Total analyses:{" "}
                {scans.length}
              </p>
            </div>

            <button
              className="new-analysis-button"
              onClick={() =>
                navigate("/analysis")
              }
            >
              New Analysis
            </button>

          </div>

          {scans.length === 0 ? (

            <div className="no-history">

              <h3>
                No analysis history
              </h3>

              <p>
                Your completed MRI analyses
                will appear here.
              </p>

            </div>

          ) : (

            <div className="history-table-wrapper">

              <table className="history-table">

                <thead>

                  <tr>
                    <th>Scan</th>
                    <th>Patient</th>
                    <th>Prediction</th>
                    <th>Confidence</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>

                </thead>

                <tbody>

                  {scans.map((scan) => (

                    <tr key={scan.id}>

                      <td>
                        #{scan.id}
                      </td>

                      <td>
                        {scan.patient_name ||
                          `Patient #${scan.patient_id}`}
                      </td>

                      <td>
                        <strong>
                          {scan.ai_prediction ||
                            "N/A"}
                        </strong>
                      </td>

                      <td>
                        {getConfidence(
                          scan.ai_confidence
                        )}
                      </td>

                      <td>
                        {scan.scan_type ||
                          "MRI"}
                      </td>

                      <td>

                        <span
                          className={getStatusClass(
                            scan.ai_status
                          )}
                        >
                          {scan.ai_status ||
                            "unknown"}
                        </span>

                      </td>

                      <td>
                        {scan.created_at
                          ? new Date(
                              scan.created_at
                            ).toLocaleString()
                          : "N/A"}
                      </td>

                      <td>

                        <button
                          className="history-view-button"
                          onClick={() =>
                            navigate(
                              `/patients/${scan.patient_id}`
                            )
                          }
                        >
                          View Patient
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </main>

    </div>
  );
}

export default History;
