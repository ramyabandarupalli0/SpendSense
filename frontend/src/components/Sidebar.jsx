import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-section-label">Workspace</div>
        <div className="sidebar-links">
          <NavLink to="/overview">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Overview</span>
          </NavLink>

          <NavLink to="/transactions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M7 10l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M17 14l-5 5-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Transactions</span>
          </NavLink>

          <NavLink to="/analytics">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="20" x2="18" y2="10" strokeLinecap="round" />
              <line x1="12" y1="20" x2="12" y2="4" strokeLinecap="round" />
              <line x1="6" y1="20" x2="6" y2="14" strokeLinecap="round" />
            </svg>
            <span>Analytics</span>
          </NavLink>

          <NavLink to="/budgets">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Budgets</span>
          </NavLink>

          <NavLink to="/profile">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.8-3.6 5-5.5 8-5.5s6.2 1.9 8 5.5" strokeLinecap="round" />
            </svg>
            <span>Profile</span>
          </NavLink>
        </div>
      </div>

      <div className="sidebar-footer-card">
        <p>Smart Cashflow</p>
        <span>Track monthly spending limits and category trends in real time.</span>
      </div>
    </aside>
  );
}

export default Sidebar;