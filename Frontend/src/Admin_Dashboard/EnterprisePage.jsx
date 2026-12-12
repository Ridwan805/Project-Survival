import { useEffect, useState } from "react";
import "./AdminDashboard.css";
import "./EnterprisePage.css";
import AdminSidebar from "./AdminSidebar";
import { formatDate, getJson, idOf } from "./adminApi";

const NONE = "—"; // shown when the database has no value yet

function EnterprisePage() {
  const [companies, setCompanies] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // loading, ready, error

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [companyList, vessels, managers, shipHeads] = await Promise.all([
          getJson("/companies"),
          getJson("/vessels"),
          getJson("/company-managers"),
          getJson("/ship-heads"),
        ]);

        const rows = companyList
          .filter((company) => company.status === "APPROVED")
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
          .map((company) => ({
            id: company._id,
            name: company.name,
            registered: formatDate(company.createdAt),
            ships: vessels.filter(
              (vessel) => idOf(vessel.companyId) === company._id,
            ).length,
            owner:
              managers.find((m) => idOf(m.companyId) === company._id)?.email ||
              NONE,
            lead:
              shipHeads.find(
                (head) =>
                  idOf(head.company_id) === company._id &&
                  head.role === "VOYAGE_OPS_MANAGER",
              )?.email || NONE,
          }));

        if (active) {
          setCompanies(rows);
          setLoadState("ready");
        }
      } catch {
        if (active) setLoadState("error");
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="ocean-admin">
      <AdminSidebar showLogout />

      <main className="ocean-admin-main">
        <div className="ocean-enterprise-top">
          <h1>Enterprise</h1>
          <button type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5h16l-6 7v7l-4-2v-5z" />
            </svg>
            Filters
          </button>
        </div>

        <div className="ocean-enterprise-scroll">
          <div className="ocean-enterprise-list">
            <div className="ocean-enterprise-row ocean-enterprise-headings">
              <span>Company</span>
              <span>Details</span>
              <span>Voyages</span>
              <span>License</span>
            </div>

            {loadState === "loading" && (
              <p className="ocean-enterprise-message">Loading companies...</p>
            )}

            {loadState === "error" && (
              <p className="ocean-enterprise-message">
                Could not load the companies. Check that the backend is running.
              </p>
            )}

            {loadState === "ready" && companies.length === 0 && (
              <p className="ocean-enterprise-message">
                No approved companies yet.
              </p>
            )}

            {companies.map((company) => (
              <article className="ocean-enterprise-row" key={company.id}>
                <div>
                  <p>{company.name}</p>
                  <h2>{NONE}</h2>
                  <p>Total Ships: {company.ships}</p>
                </div>

                <dl>
                  <dt>Registered</dt>
                  <dd>{company.registered}</dd>
                  <dt>Owner</dt>
                  <dd>{company.owner}</dd>
                  <dt>Operations Lead</dt>
                  <dd>{company.lead}</dd>
                </dl>

                <dl>
                  <dt>Successful Trips</dt>
                  <dd>{NONE}</dd>
                  <dt>Unsuccessful Trips</dt>
                  <dd>{NONE}</dd>
                </dl>

                <p>{NONE}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default EnterprisePage;