import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./AdminDashboard.css";
import "./ActivityPage.css"; // same top row and panel layout as Activity Log
import "./ApprovalsPage.css";
import AdminSidebar from "./AdminSidebar";

// Sample data copied from the Figma design (not connected to the backend yet).
const SUMMARY = { approved: 18, pending: 12, rejected: 3, suspended: 2 };

const REQUEST = {
  company: "Hawk Eye",
  regNumber: "REG- 1045",
  email: "guelmokai@hawkeye.com",
  date: "December 8, 2026",
};

const REASONS = [
  "Registration details do not match official records",
  "Duplicate company registration",
  "Incomplete documentation submitted",
  "Other",
];

const EMPTY_ROWS = 4;
const LIST = "/admin/approvals";

/* PAGE 1: the table of pending requests */
function PendingRequests({ search }) {
  const navigate = useNavigate();
  const text = `${REQUEST.company} ${REQUEST.regNumber} ${REQUEST.email}`;
  const match = text.toLowerCase().includes(search.trim().toLowerCase());

  return (
    <section className="ocean-activity-panel">
      <header className="ocean-activity-panel-header">
        <h2>Pending Requests</h2>
        <button type="button" className="ocean-activity-filters">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16l-6 7v7l-4-2v-5z" />
          </svg>
          Filters
        </button>
      </header>

      <div className="ocean-activity-table-wrap">
        <table className="ocean-approvals-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Registration Number</th>
              <th>Manager Email</th>
              <th>Registration Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {match ? (
              <tr>
                <td>{REQUEST.company}</td>
                <td>{REQUEST.regNumber}</td>
                <td>
                  <a href={`mailto:${REQUEST.email}`}>{REQUEST.email}</a>
                </td>
                <td>{REQUEST.date}</td>
                <td>
                  <button
                    type="button"
                    onClick={() => navigate(`${LIST}/review`)}
                  >
                    Review
                  </button>
                </td>
              </tr>
            ) : (
              <tr>
                <td colSpan={5}>No requests match your search</td>
              </tr>
            )}

            {Array.from({ length: EMPTY_ROWS }, (_, index) => (
              <tr key={index} aria-hidden="true">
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
  );
}

/* PAGE 2: review one registration */
function ReviewRegistration() {
  const navigate = useNavigate();

  return (
    <section className="ocean-activity-panel ocean-review">
      <header>
        <button
          type="button"
          className="ocean-review-back"
          aria-label="Back to pending requests"
          onClick={() => navigate(LIST)}
        >
          ←
        </button>
        <h2>Review Company Registration</h2>
      </header>

      {/* The boxes are empty in the design */}
      <div className="ocean-review-fields">
        <label>
          Company Name
          <input type="text" />
        </label>
        <label>
          Registration Number
          <input type="text" />
        </label>
        <label>
          Country
          <input type="text" />
        </label>
        <label>
          Manager Email
          <input type="text" />
        </label>
      </div>

      <p className="ocean-review-time">
        To Be
        <br />
        Registered At
        <span>Today, 8.24 PM</span>
      </p>

      <div className="ocean-review-buttons">
        <button
          type="button"
          className="ocean-button-light"
          onClick={() => navigate(`${LIST}/reject`)}
        >
          Reject
        </button>
        <button
          type="button"
          className="ocean-button-dark"
          onClick={() => navigate(`${LIST}/approve`)}
        >
          Approve
        </button>
      </div>
    </section>
  );
}

/* PAGE 3: reject */
function RejectRegistration() {
  const navigate = useNavigate();
  const [reason, setReason] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    navigate(LIST); // nothing is saved until the backend is connected
  }

  return (
    <form className="ocean-decision ocean-reject" onSubmit={handleSubmit}>
      <h2>Reject Company Registration</h2>
      <p>
        {REQUEST.company} ({REQUEST.regNumber})
      </p>

      <fieldset>
        <legend>Reason (required)</legend>
        {REASONS.map((item) => (
          <label key={item} className="ocean-reason">
            <input
              type="radio"
              name="reason"
              value={item}
              checked={reason === item}
              onChange={() => setReason(item)}
              required
            />
            {item}
          </label>
        ))}
      </fieldset>

      <label className="ocean-text-field">
        Please state your reason
        <input type="text" required={reason === "Other"} />
      </label>

      <label className="ocean-text-field">
        Additional Notes (Optional)
        <textarea rows={2} />
      </label>

      <div className="ocean-decision-buttons">
        <button
          type="button"
          className="ocean-button-light"
          onClick={() => navigate(`${LIST}/review`)}
        >
          Go Back
        </button>
        <button type="submit" className="ocean-button-dark">
          Confirm
        </button>
      </div>
    </form>
  );
}

/* PAGE 4: approve */
function ConfirmApproval() {
  const navigate = useNavigate();

  return (
    <section className="ocean-decision ocean-approve">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="24" />
        <path d="M33 22a10 10 0 1 1-5-7M19 23l5 5 10-11" />
      </svg>
      <h2>Confirm Approval</h2>
      <p>You are about to approve the registration for</p>
      <strong>
        {REQUEST.company} ({REQUEST.regNumber})
      </strong>
      <p className="ocean-approve-note">
        The company manager will receive an email notification and may begin
        registering vessels. This action will be logged under your Fleet
        Administrator account.
      </p>

      <div className="ocean-decision-buttons">
        <button
          type="button"
          className="ocean-button-light"
          onClick={() => navigate(`${LIST}/review`)}
        >
          Go Back
        </button>
        <button
          type="button"
          className="ocean-button-dark"
          onClick={() => navigate(LIST)}
        >
          Confirm
        </button>
      </div>
    </section>
  );
}

function ApprovalsPage() {
  const { step } = useParams(); // review, reject, approve or nothing
  const [search, setSearch] = useState("");

  let content = <PendingRequests search={search} />;
  if (step === "review") content = <ReviewRegistration />;
  if (step === "reject") content = <RejectRegistration />;
  if (step === "approve") content = <ConfirmApproval />;

  return (
    <div className="ocean-admin">
      <AdminSidebar showLogout showDashboard />

      <main className="ocean-admin-main">
        <h1>Company Approval Requests</h1>

        {/* TOP: stays the same on all four pages */}
        <section className="ocean-activity-top">
          <div className="ocean-admin-stat-card">
            <p>Approved</p>
            <h2>{SUMMARY.approved}</h2>
          </div>

          <div className="ocean-admin-stat-card">
            <p>Pending/Rejected/Suspended</p>
            <h2>
              {SUMMARY.pending}/{SUMMARY.rejected}/{SUMMARY.suspended}
            </h2>
          </div>

          <div className="ocean-activity-actions">
            <label htmlFor="request-search">Search Requests</label>
            <div className="ocean-activity-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10" cy="10" r="6" />
                <path d="M15 15l5 5" />
              </svg>
              <input
                id="request-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="ocean-updated">Updated 2 min ago</div>
          </div>
        </section>

        {content}
      </main>
    </div>
  );
}

export default ApprovalsPage;