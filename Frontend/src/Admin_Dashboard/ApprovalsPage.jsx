import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./AdminDashboard.css";
import "./ActivityPage.css"; // same top row and panel layout as Activity Log
import "./ApprovalsPage.css";
import AdminSidebar from "./AdminSidebar";
import { formatDate, getJson, idOf, patchJson } from "./adminApi";

const REASONS = [
  "Registration details do not match official records",
  "Duplicate company registration",
  "Incomplete documentation submitted",
  "Other",
];

const MIN_ROWS = 5; // the design always shows five rows
const LIST = "/admin/approvals";

// "Updated just now" / "Updated 2 min ago"
function updatedText(fetchedAt, now, loadState) {
  if (!fetchedAt) return loadState === "error" ? "Not updated" : "Loading...";
  const minutes = Math.floor((now - fetchedAt) / 60000);
  return minutes < 1 ? "Updated just now" : `Updated ${minutes} min ago`;
}

/* A short message inside the white panel */
function PanelMessage({ children, onRetry }) {
  return (
    <section className="ocean-activity-panel ocean-panel-message">
      <p>{children}</p>
      {onRetry && (
        <button type="button" className="ocean-button-dark" onClick={onRetry}>
          Try again
        </button>
      )}
    </section>
  );
}

/* PAGE 1: the table of pending requests */
function PendingRequests({ requests, search }) {
  const navigate = useNavigate();
  const query = search.trim().toLowerCase();

  const rows = requests.filter((request) =>
    `${request.name} ${request.registrationNo} ${request.email}`
      .toLowerCase()
      .includes(query),
  );

  const emptyRows = Math.max(0, MIN_ROWS - rows.length - (rows.length ? 0 : 1));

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
            {rows.map((request) => (
              <tr key={request._id}>
                <td>{request.name}</td>
                <td>{request.registrationNo}</td>
                <td>
                  {request.email === "—" ? (
                    "—"
                  ) : (
                    <a href={`mailto:${request.email}`}>{request.email}</a>
                  )}
                </td>
                <td>{formatDate(request.createdAt)}</td>
                <td>
                  <button
                    type="button"
                    onClick={() => navigate(`${LIST}/${request._id}/review`)}
                  >
                    Review
                  </button>
                </td>
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td colSpan={5}>
                  {requests.length === 0
                    ? "No pending requests"
                    : "No requests match your search"}
                </td>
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
  );
}

/* PAGE 2: review one registration */
function ReviewRegistration({ request }) {
  const navigate = useNavigate();

  // "Today, 8.24 PM": the time of this review
  const [time] = useState(() =>
    new Date()
      .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
      .replace(":", "."),
  );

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

      <div className="ocean-review-fields">
        <label>
          Company Name
          <input type="text" value={request.name} readOnly />
        </label>
        <label>
          Registration Number
          <input type="text" value={request.registrationNo} readOnly />
        </label>
        <label>
          Country
          <input type="text" value={request.country} readOnly />
        </label>
        <label>
          Manager Email
          <input type="text" value={request.email} readOnly />
        </label>
      </div>

      <p className="ocean-review-time">
        To Be
        <br />
        Registered At
        <span>Today, {time}</span>
      </p>

      <div className="ocean-review-buttons">
        <button
          type="button"
          className="ocean-button-light"
          onClick={() => navigate(`${LIST}/${request._id}/reject`)}
        >
          Reject
        </button>
        <button
          type="button"
          className="ocean-button-dark"
          onClick={() => navigate(`${LIST}/${request._id}/approve`)}
        >
          Approve
        </button>
      </div>
    </section>
  );
}

/* PAGE 3: reject */
function RejectRegistration({ request, onDecided }) {
  const navigate = useNavigate();
  const [reason, setReason] = useState("");
  const [otherReason, setOtherReason] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const text = reason === "Other" ? otherReason.trim() : reason;
    const extra = notes.trim();

    try {
      await patchJson(`/companies/${request._id}/review`, {
        status: "REJECTED",
        rejectionReason: extra ? `${text} - Notes: ${extra}` : text,
      });
      await onDecided();
      navigate(LIST);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="ocean-decision ocean-reject" onSubmit={handleSubmit}>
      <h2>Reject Company Registration</h2>
      <p>
        {request.name} ({request.registrationNo})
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
        <input
          type="text"
          value={otherReason}
          onChange={(event) => setOtherReason(event.target.value)}
          required={reason === "Other"}
        />
      </label>

      <label className="ocean-text-field">
        Additional Notes (Optional)
        <textarea
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>

      {error && (
        <p className="ocean-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="ocean-decision-buttons">
        <button
          type="button"
          className="ocean-button-light"
          disabled={saving}
          onClick={() => navigate(`${LIST}/${request._id}/review`)}
        >
          Go Back
        </button>
        <button type="submit" className="ocean-button-dark" disabled={saving}>
          {saving ? "Saving..." : "Confirm"}
        </button>
      </div>
    </form>
  );
}

/* PAGE 4: approve */
function ConfirmApproval({ request, onDecided }) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setSaving(true);
    setError("");

    try {
      await patchJson(`/companies/${request._id}/review`, {
        status: "APPROVED",
      });
      await onDecided();
      navigate(LIST);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <section className="ocean-decision ocean-approve">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="24" />
        <path d="M33 22a10 10 0 1 1-5-7M19 23l5 5 10-11" />
      </svg>
      <h2>Confirm Approval</h2>
      <p>You are about to approve the registration for</p>
      <strong>
        {request.name} ({request.registrationNo})
      </strong>
      <p className="ocean-approve-note">
        The company manager will receive an email notification and may begin
        registering vessels. This action will be logged under your Fleet
        Administrator account.
      </p>

      {error && (
        <p className="ocean-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="ocean-decision-buttons">
        <button
          type="button"
          className="ocean-button-light"
          disabled={saving}
          onClick={() => navigate(`${LIST}/${request._id}/review`)}
        >
          Go Back
        </button>
        <button
          type="button"
          className="ocean-button-dark"
          disabled={saving}
          onClick={handleConfirm}
        >
          {saving ? "Saving..." : "Confirm"}
        </button>
      </div>
    </section>
  );
}

function ApprovalsPage() {
  const { companyId, step } = useParams(); // step: review, reject, approve
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // loading, ready, error
  const [fetchedAt, setFetchedAt] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      const [companyList, managerList] = await Promise.all([
        getJson("/companies"),
        getJson("/company-managers"),
      ]);
      setCompanies(companyList);
      setManagers(managerList);
      setFetchedAt(Date.now());
      setNow(Date.now());
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // keeps "Updated 2 min ago" correct
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const count = (status) =>
    companies.filter((company) => company.status === status).length;

  const emailByCompany = {};
  managers.forEach((manager) => {
    emailByCompany[idOf(manager.companyId)] = manager.email;
  });

  const pending = companies
    .filter((company) => company.status === "PENDING")
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((company) => ({
      ...company,
      email: emailByCompany[company._id] || "—",
    }));

  const selected = pending.find((request) => request._id === companyId);

  let content;
  if (loadState === "loading") {
    content = <PanelMessage>Loading requests...</PanelMessage>;
  } else if (loadState === "error") {
    content = (
      <PanelMessage
        onRetry={() => {
          setLoadState("loading");
          load();
        }}
      >
        Could not load the requests. Check that the backend is running.
      </PanelMessage>
    );
  } else if (companyId && !selected) {
    content = (
      <PanelMessage onRetry={() => navigate(LIST)}>
        This request was not found or is no longer pending.
      </PanelMessage>
    );
  } else if (selected && step === "review") {
    content = <ReviewRegistration request={selected} />;
  } else if (selected && step === "reject") {
    content = <RejectRegistration request={selected} onDecided={load} />;
  } else if (selected && step === "approve") {
    content = <ConfirmApproval request={selected} onDecided={load} />;
  } else {
    content = <PendingRequests requests={pending} search={search} />;
  }

  const ready = loadState === "ready";

  return (
    <div className="ocean-admin">
      <AdminSidebar showLogout showDashboard />

      <main className="ocean-admin-main">
        <h1>Company Approval Requests</h1>

        {/* TOP: stays the same on all four pages */}
        <section className="ocean-activity-top">
          <div className="ocean-admin-stat-card">
            <p>Approved</p>
            <h2>{ready ? count("APPROVED") : "—"}</h2>
          </div>

          <div className="ocean-admin-stat-card">
            <p>Pending/Rejected/Suspended</p>
            <h2>
              {ready
                ? `${count("PENDING")}/${count("REJECTED")}/${count("SUSPENDED")}`
                : "—"}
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
            <div className="ocean-updated">{updatedText(fetchedAt, now, loadState)}</div>
          </div>
        </section>

        {content}
      </main>
    </div>
  );
}

export default ApprovalsPage;