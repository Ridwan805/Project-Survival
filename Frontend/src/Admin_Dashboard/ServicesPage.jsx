import { useState } from "react";
import "./AdminDashboard.css";
import "./ActivityPage.css"; // same top row and panel layout as Activity Log
import "./ServicesPage.css";
import AdminSidebar from "./AdminSidebar";

// Sample numbers copied from the Figma design (no backend for services yet).
const SUMMARY = { resolved: 32, inProgress: 7, open: 18, overdue: 4 };

const EMPTY_ROWS = 5; // the design shows five empty rows

function ServicesPage() {
  const [search, setSearch] = useState("");

  return (
    <div className="ocean-admin">
      <AdminSidebar showLogout showDashboard />

      <main className="ocean-admin-main">
        <h1>Services Log</h1>

        {/* TOP: two statistics, search and new service */}
        <section className="ocean-activity-top">
          <div className="ocean-admin-stat-card">
            <p>Resolved</p>
            <h2>{SUMMARY.resolved}</h2>
          </div>

          <div className="ocean-admin-stat-card">
            <p>In progress/Open/Overdue</p>
            <h2>
              {SUMMARY.inProgress}/{SUMMARY.open}/{SUMMARY.overdue}
            </h2>
          </div>

          <div className="ocean-activity-actions">
            <label htmlFor="service-search">Search Services</label>
            <div className="ocean-activity-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10" cy="10" r="6" />
                <path d="M15 15l5 5" />
              </svg>
              <input
                id="service-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <button type="button">Add New Service</button>
          </div>
        </section>

        {/* REQUEST QUEUE TABLE */}
        <section className="ocean-activity-panel">
          <header className="ocean-activity-panel-header">
            <h2>Request Queue</h2>
            <button type="button" className="ocean-activity-filters">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 5h16l-6 7v7l-4-2v-5z" />
              </svg>
              Filters
            </button>
          </header>

          <div className="ocean-activity-table-wrap">
            <table className="ocean-services-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Request</th>
                  <th>Site</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: EMPTY_ROWS }, (_, index) => (
                  <tr key={index} aria-hidden="true">
                    <td />
                    <td />
                    <td />
                    <td />
                    <td />
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ServicesPage;