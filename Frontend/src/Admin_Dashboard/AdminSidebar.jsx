import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminSidebar.css";

// Left sidebar shared by the admin pages.
// Its main styles are the "ocean-admin-sidebar" rules in AdminDashboard.css.
function AdminSidebar({ showLogout = false, showDashboard = false }) {
  const navigate = useNavigate();
  const [requestsOpen, setRequestsOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("company");
    navigate("/login");
  }

  return (
    <aside className="ocean-admin-sidebar">
      <img
        src="/Homepage/logo_bb.png"
        alt="OceanBridge"
        className="ocean-admin-logo"
      />

      <nav className="ocean-admin-nav">
        {/* Requests opens and closes the two options under it */}
        <div className="ocean-admin-requests">
          <button
            type="button"
            aria-expanded={requestsOpen}
            onClick={() => setRequestsOpen(!requestsOpen)}
          >
            Requests
          </button>

          {requestsOpen && (
            <div className="ocean-admin-submenu">
              <button type="button" onClick={() => navigate("/admin/approvals")}>
                Approved
              </button>
              <button type="button" onClick={() => navigate("/admin/services")}>
                Services
              </button>
            </div>
          )}
        </div>

        {/* The Services Log design shows Dashboard in place of Activity */}
        {showDashboard ? (
          <button type="button" onClick={() => navigate("/admin/dashboard")}>
            Dashboard
          </button>
        ) : (
          <button type="button" onClick={() => navigate("/admin/activity")}>
            Activity
          </button>
        )}

        <button type="button" onClick={() => navigate("/admin/enterprise")}>
          Enterprise
        </button>
      </nav>

      {showLogout && (
        <button
          type="button"
          className="ocean-admin-logout"
          onClick={handleLogout}
        >
          Log Out
        </button>
      )}
    </aside>
  );
}

export default AdminSidebar;