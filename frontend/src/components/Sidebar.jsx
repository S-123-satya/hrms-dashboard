import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">👥</div>
        <div>
          <h1>HRMS Lite</h1>
          <span>Management Portal</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-label">Main Menu</div>

        <NavLink
          to="/"
          end
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-link-icon">📊</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/employees"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-link-icon">👤</span>
          Employees
        </NavLink>

        <NavLink
          to="/attendance"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-link-icon">📋</span>
          Attendance
        </NavLink>
      </nav>
    </aside>
  );
}
