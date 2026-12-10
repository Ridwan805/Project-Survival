import "./AdminDashboard.css";
import "./EnterprisePage.css";
import AdminSidebar from "./AdminSidebar";

// Sample data copied from the Figma design (not connected to the backend yet).
const COMPANIES = [
  {
    code: "S_190",
    name: "South Renegade",
    ships: 6,
    registered: "January 7, 2026",
    owner: "Mike Oxenbridge",
    lead: "Marco Haller",
    successful: 57,
    unsuccessful: 3,
    license: "IMO 8093209",
  },
  {
    code: "S_132",
    name: "Hellraiser",
    ships: 2,
    registered: "January 14, 2026",
    owner: "Kevin Crown",
    lead: "Troy Gildan",
    successful: 12,
    unsuccessful: 0,
    license: "IMO 8093111",
  },
  {
    code: "S_265",
    name: "East Crown",
    ships: 1,
    registered: "December 1, 2026",
    owner: "Von Dromer",
    lead: "Natalie Shafer",
    successful: 0,
    unsuccessful: 0,
    license: "IMO 8093792",
  },
];

function EnterprisePage() {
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

            {COMPANIES.map((company) => (
              <article className="ocean-enterprise-row" key={company.code}>
                <div>
                  <p>{company.name}</p>
                  <h2>{company.code}</h2>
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
                  <dd>{company.successful}</dd>
                  <dt>Unsuccessful Trips</dt>
                  <dd>{company.unsuccessful}</dd>
                </dl>

                <p>{company.license}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default EnterprisePage;