import { useEffect, useMemo, useState } from "react";
import "./AdminDashboard.css";
import FleetMap from "./FleetMap";
import ShipDetails from "./ShipDetails";


function AdminDashboard() {
  
    const [vessels, setVessels] = useState([]);
    const [loadingVessels, setLoadingVessels] = useState(true);
    const [vesselError, setVesselError] = useState("");
    const [totalCompanies, setTotalCompanies] = useState(null);
    const [companies, setCompanies] = useState([]);
    const [selectedCompany, setSelectedCompany] = useState("ALL");
    const [selectedShip, setSelectedShip] = useState(null);

  // Fetch registered vessels from MongoDB
    useEffect(() => {
        const controller = new AbortController();

        async function fetchVessels() {
        try {
            setLoadingVessels(true);
            setVesselError("");

            const response = await fetch(
            "http://localhost:4000/api/v1/vessels",
            { signal: controller.signal }
            );

            if (!response.ok) {
            throw new Error("Failed to fetch vessels");
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
            throw new Error("Invalid vessel data received");
            }

            setVessels(data);
        } catch (error) {
            if (error.name !== "AbortError") {
            setVesselError(error.message);
            }
        } finally {
            if (!controller.signal.aborted) {
            setLoadingVessels(false);
            }
        }
        }

        fetchVessels();

        return () => {
        controller.abort();
        };
    }, []);

    // Fetch total registered companies from MongoDB
    useEffect(() => {
        const controller = new AbortController();

        async function fetchCompanies() {
        try {
            const response = await fetch(
            "http://localhost:4000/api/v1/companies",
            { signal: controller.signal }
            );

            if (!response.ok) {
            throw new Error("Failed to fetch companies");
            }


            const companyData = await response.json();

            if (!Array.isArray(companyData)) {
            throw new Error("Invalid company data received");
            }

            setCompanies(companyData);
            const approvedCompanies = companyData.filter(
                (company) => company.status === "APPROVED"
            );

                setTotalCompanies(approvedCompanies.length);


        } catch (error) {
            if (error.name !== "AbortError") {
            console.error("Company fetch error:", error);
            }
        }
        }

        fetchCompanies();

        return () => {
        controller.abort();
        };
     }, []);


        const companyStatuses = useMemo(() => {
        const counts = {
            APPROVED: 0,
            PENDING: 0,
            REJECTED: 0,
            SUSPENDED: 0,
        };

        companies.forEach((company) => {
            if (Object.hasOwn(counts, company.status)) {
            counts[company.status] += 1;
            }
        });

        return counts;
        }, [companies]);



        const approvedCompanyIds = useMemo(() => {
        return new Set(
            companies
            .filter((company) => company.status === "APPROVED")
            .map((company) => String(company._id))
        );
        }, [companies]);

        const approvedVessels = useMemo(() => {
        return vessels.filter((vessel) => {
            const companyId =
            typeof vessel.companyId === "object"
                ? vessel.companyId?._id
                : vessel.companyId;

            return approvedCompanyIds.has(String(companyId));
        });
        }, [vessels, approvedCompanyIds]);


        const shipStatuses = useMemo(() => {
        const counts = {
            AVAILABLE: 0,
            SAILING: 0,
            INACTIVE: 0,
            UNDER_MAINTENANCE: 0,
        };

        approvedVessels.forEach((vessel) => {
            if (Object.hasOwn(counts, vessel.status)) {
            counts[vessel.status] += 1;
            }
        });

        return [
        {
        label: "Active",
        count: counts.AVAILABLE + counts.SAILING,
        },
        {
        label: "Inactive",
        count: counts.INACTIVE,
        },
        {
        label: "In repair",
        count: counts.UNDER_MAINTENANCE,
        },
    ];
    }, [approvedVessels]);

    const maxShipCount = Math.max(
    ...shipStatuses.map((item) => item.count),
    1
    );


    const dashboardData = {
    totalShips: approvedVessels.length,
    totalCompanies: totalCompanies,
    onTimeArrivalRate: null,
    currentVoyages: null,
    };

  return (
    <div className="ocean-admin">
      {/* LEFT SIDEBAR */}
      <aside className="ocean-admin-sidebar">
        <img
          src="/Homepage/logo_bb.png"
          alt="OceanBridge"
          className="ocean-admin-logo"
        />

        <nav className="ocean-admin-nav">
          <button type="button">Requests</button>
          <button type="button">Activity</button>
          <button type="button">Enterprise</button>
        </nav>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="ocean-admin-main">
        <h1>Welcome To Dashboard</h1>

        {/* TOP STATISTICS */}
        <section className="ocean-admin-stats">
          
        <div className="ocean-admin-stat-card">
        <p>Total Companies</p>

        <h2>
            {dashboardData.totalCompanies === null
            ? "—"
            : dashboardData.totalCompanies}
        </h2>

            <div className="ocean-company-status-summary">
                <span className="ocean-company-approved">
                    {companyStatuses.APPROVED} Approved
                </span>

            </div>
        </div>


          <div className="ocean-admin-stat-card">
            <p>Total Companies</p>
            <h2>
            {dashboardData.totalCompanies === null
                ? "—"
                : dashboardData.totalCompanies}
            </h2>
          </div>

          <div className="ocean-admin-stat-card">
            <p>On-time arrival rate</p>
            <h2>
            {dashboardData.onTimeArrivalRate === null
                ? "—"
                : `${dashboardData.onTimeArrivalRate}%`}
            </h2>
          </div>
        </section>

        {/* CHART AND MAP */}
        <section className="ocean-admin-content">
          <div className="ocean-admin-chart-card">
            <h2>Ship Status</h2>

            <div className="ocean-admin-chart">

            {shipStatuses.map((item) => (
            <div
                className="ocean-admin-chart-column"
                key={item.label}
            >
                <div className="ocean-admin-bar-area">
                <div
                    className="ocean-admin-bar"
                    
                    style={{
                    height: `${
                        item.count === 0
                        ? 0
                        : Math.max(
                            (item.count / maxShipCount) * 100,
                            2
                            )
                    }%`,
                    }}

                >
                    <span className="ocean-admin-bar-value">
                    {item.count}
                    </span>
                </div>
                </div>

                <p>{item.label}</p>
            </div>
            ))}

            </div>
          </div>

          {/* MAP PLACEHOLDER */}
        {/* INTERACTIVE FLEET MAP */}
        
        <div className="ocean-admin-map-card">
        <FleetMap
            vessels={approvedVessels}
            companies={companies}
            onShipSelect={setSelectedShip}
        />
        </div>

        </section>

        {/* BOTTOM INFORMATION */}
        <section className="ocean-admin-bottom">
          
          <div className="ocean-admin-company">
            <label htmlFor="ocean-company-select">
                Company
            </label>

            <select
                id="ocean-company-select"
                className="ocean-admin-company-select"
                value={selectedCompany}
                onChange={(event) =>
                setSelectedCompany(event.target.value)
                }
            >
                <option value="ALL">All Companies</option>

                {companies
                    .filter((company) => company.status === "APPROVED")
                    .map((company) => (
                <option
                    key={company._id}
                    value={company._id}
                >
                    {company.name}
                </option>
                ))}
            </select>
          </div>


          <div className="ocean-admin-voyages">
            <span>Current Voyages</span>
            <div>{dashboardData.currentVoyages ?? "—"}</div>
          </div>
        </section>
        
        {/* SHIP DETAILS — MATCHES FIGMA LAYOUT */}
        {selectedShip && (
        <div className="ocean-admin-ship-details">
            <ShipDetails
            ship={selectedShip}
            onClose={() => setSelectedShip(null)}
            />
        </div>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
