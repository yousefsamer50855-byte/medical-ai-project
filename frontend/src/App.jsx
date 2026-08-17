import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Analysis from "./pages/Analysis";
import Results from "./pages/Results";
import History from "./pages/History";
import Patients from "./pages/Patients";
import Reports from "./pages/Reports";
import PatientDetails from "./pages/PatientDetails";
import AddPatient from "./pages/AddPatient";

import MainLayout from "./components/MainLayout";
import ReportDetails from "./pages/ReportDetails";

import "./Login.css";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Authentication */}

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* Main Application */}

        <Route
          element={<MainLayout />}
        >

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/analysis"
            element={<Analysis />}
          />

          <Route
            path="/results"
            element={<Results />}
          />

          <Route
            path="/history"
            element={<History />}
          />

          <Route
            path="/patients"
            element={<Patients />}
          />
          <Route
             path="/patients/add"
               element={<AddPatient />}
           />
           <Route
              path="/patients/:id"
              element={<PatientDetails />}
          />
          <Route
            path="/reports"
            element={<Reports />}
          />

          <Route
  path="/reports/:id"
  element={<ReportDetails />}
/>

        </Route>

      </Routes>

    </BrowserRouter>

  );
}

export default App;