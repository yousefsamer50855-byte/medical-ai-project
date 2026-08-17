import { NavLink } from "react-router-dom";
import "../Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">

        <div className="logo-icon">
          🏥
        </div>

        <div>
          <h2>Medical AI</h2>
          <span>Medical Imaging</span>
        </div>

      </div>


      <nav className="sidebar-nav">

        <NavLink
          to="/dashboard"
          className="sidebar-link"
        >
          <span>📊</span>
          Dashboard
        </NavLink>


        <NavLink
          to="/analysis"
          className="sidebar-link"
        >
          <span>🔬</span>
          New Analysis
        </NavLink>


        <NavLink
          to="/patients"
          className="sidebar-link"
        >
          <span>👥</span>
          Patients
        </NavLink>


        <NavLink
          to="/history"
          className="sidebar-link"
        >
          <span>📋</span>
          Analysis History
        </NavLink>


        <NavLink
          to="/reports"
          className="sidebar-link"
        >
          <span>📄</span>
          Reports
        </NavLink>

      </nav>


      <div className="sidebar-bottom">

        <NavLink
          to="/"
          className="sidebar-link logout-link"
        >
          <span>🚪</span>
          Logout
        </NavLink>

      </div>

    </aside>
  );
}

export default Sidebar;