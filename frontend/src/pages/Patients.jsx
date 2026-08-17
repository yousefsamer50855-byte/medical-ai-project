
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Patients.css";

function Patients() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/patients",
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
            data.message || "Failed to load patients."
          );
        }

        setPatients(
          Array.isArray(data.patients)
            ? data.patients
            : []
        );
      } catch (err) {
        console.error("Patients error:", err);
        setError(
          err.message || "Failed to load patients."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  if (loading) {
    return (
      <div className="patients-page">
        <header className="patients-header">
          <div>
            <h1>Patients</h1>
            <p>Patient management</p>
          </div>
        </header>

        <main className="patients-content">
          <div className="patients-card">
            <p>Loading patients...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patients-page">
        <header className="patients-header">
          <div>
            <h1>Patients</h1>
            <p>Patient management</p>
          </div>
        </header>

        <main className="patients-content">
          <div className="patients-card">
            <p style={{ color: "red" }}>
              {error}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="patients-page">

      <header className="patients-header">
        <div>
          <h1>Patients</h1>
          <p>Patient management</p>
        </div>
      </header>

      <main className="patients-content">

        <div className="patients-card">

          <div className="patients-top">

            <div>
              <h2>Patient List</h2>
              <p>
                Total patients: {patients.length}
              </p>
            </div>

            <button
              className="add-patient-button"
              onClick={() => navigate("/patients/add")}
            >
              Add Patient
            </button>

          </div>

          {patients.length === 0 ? (

            <div className="no-results">
              <h3>No patients found</h3>
              <p>
                Add a patient to start managing
                medical records.
              </p>
            </div>

          ) : (

            <table>

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Date of Birth</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {patients.map((patient) => (

                  <tr key={patient.id}>

                    <td>
                      P{String(patient.id).padStart(3, "0")}
                    </td>

                    <td>
                      {patient.full_name}
                    </td>

                    <td>
                      {patient.date_of_birth
                        ? new Date(
                            patient.date_of_birth
                          ).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td>
                      {patient.gender || "N/A"}
                    </td>

                    <td>
                      {patient.phone || "N/A"}
                    </td>

                    <td>

                      <button
                        className="view-button"
                        onClick={() =>
                          navigate(
                            `/patients/${patient.id}`
                          )
                        }
                      >
                        View
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      </main>

    </div>
  );
}

export default Patients;
