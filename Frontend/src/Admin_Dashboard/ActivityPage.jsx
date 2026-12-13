import { useState } from "react";
import "./AdminDashboard.css";
import "./ActivityPage.css";
import AdminSidebar from "./AdminSidebar";

// Sample data copied from the Figma design.
// The backend has no tasks API yet, so replace this when it is ready.
const SUMMARY = { total: 24, inProgress: 2, completed: 20, overdue: 2 };

const TASKS = [
  {
    id: 1,
    title: "Departure of Butterfly",
    company: "C_594",
    dueDate: "November 15, 2026",
    priority: "Medium",
    status: "In-progress",
  },
];

const MIN_ROWS = 5; // the design always shows five rows

function ActivityPage() {
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const tasks = TASKS.filter((task) => task.title.toLowerCase().includes(query));
  const noMatch = tasks.length === 0;
  const emptyRows = MIN_ROWS - tasks.length - (noMatch ? 1 : 0);

  return (
    <div className="ocean-admin">
      <AdminSidebar showLogout />

      <main className="ocean-admin-main">
        <h1>Activity Log</h1>

        {/* TOP: two statistics, search and new task */}
        <section className="ocean-activity-top">
          <div className="ocean-admin-stat-card">
            <p>Total Tasks</p>
            <h2>{SUMMARY.total}</h2>
          </div>

          <div className="ocean-admin-stat-card">
            <p>In progress/Completed/Overdue</p>
            <h2>
              {SUMMARY.inProgress}/{SUMMARY.completed}/{SUMMARY.overdue}
            </h2>
          </div>

          <div className="ocean-activity-actions">
            <label htmlFor="task-search">Search Tasks</label>
            <div className="ocean-activity-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10" cy="10" r="6" />
                <path d="M15 15l5 5" />
              </svg>
              <input
                id="task-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <button type="button">Create New Task</button>
          </div>
        </section>

        {/* ACTIVE TASKS TABLE */}
        <section className="ocean-activity-panel">
          <header className="ocean-activity-panel-header">
            <h2>Active Tasks</h2>
            <button type="button" className="ocean-activity-filters">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 5h16l-6 7v7l-4-2v-5z" />
              </svg>
              Filters
            </button>
          </header>

          <div className="ocean-activity-table-wrap">
            <table className="ocean-activity-table">
              <thead>
                <tr>
                  <th>Tasks</th>
                  <th>Company</th>
                  <th>Due Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td>{task.title}</td>
                    <td>{task.company}</td>
                    <td>{task.dueDate}</td>
                    <td>{task.priority}</td>
                    <td>{task.status}</td>
                  </tr>
                ))}

                {noMatch && (
                  <tr>
                    <td colSpan={5}>No tasks match your search</td>
                  </tr>
                )}

                {Array.from({ length: emptyRows }, (_, index) => (
                  <tr key={`empty-${index}`} aria-hidden="true">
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

export default ActivityPage;