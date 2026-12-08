
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import "./FleetMap.css";
import { PORTS } from "./ports";

maplibregl.setWorkerUrl(workerUrl);

// Temporary fictional ships for UI testing only.
// const demoShips = [
//   {
//     id: "demo-1",
//     name: "MV Ocean Explorer",
//     imo: "9876543",
//     company: "Butterfly",
//     status: "SAILING",
//     route: "Chattogram - Singapore",
//     latitude: 18.5,
//     longitude: 92.5,
//   },
//   {
//     id: "demo-2",
//     name: "MV Atlantic Star",
//     imo: "9765432",
//     company: "Atlantic Shipping",
//     status: "AVAILABLE",
//     route: "Singapore - Rotterdam",
//     latitude: 1.3,
//     longitude: 103.8,
//   },
//   {
//     id: "demo-3",
//     name: "MV Pacific Horizon",
//     imo: "9654321",
//     company: "Butterfly",
//     status: "UNDER_MAINTENANCE",
//     route: "Dubai - Mumbai",
//     latitude: 25.2,
//     longitude: 55.2,
//   },
// ];

    function MapCanvas({
    ships,
    expanded = false,
    onSelectShip,
    }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [65, 18],
      zoom: expanded ? 2.5 : 2,
      minZoom: 1,
      maxZoom: 18,
      renderWorldCopies: false,
      attributionControl: true,
    });

    map.addControl(
      new maplibregl.NavigationControl(),
      "top-right"
    );

    mapRef.current = map;
    map.on("load", () => {
        map.resize();
    });

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [expanded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    ships.forEach((ship) => {
      if (
        ship.latitude == null ||
        ship.longitude == null ||
        !Number.isFinite(Number(ship.latitude)) ||
        !Number.isFinite(Number(ship.longitude))
      ) {
        return;
      }

      const markerElement = document.createElement("button");
      markerElement.type = "button";
      markerElement.className = "ocean-ship-marker";
      markerElement.textContent = "⛴";
      markerElement.addEventListener("click", () => {
        onSelectShip?.(ship);
        });
      markerElement.title = ship.name;
      markerElement.setAttribute(
        "aria-label",
        `Show information for ${ship.name}`
      );

    //  const popupContent = document.createElement("div"); 
    //   popupContent.className = "ocean-ship-popup";

    //   const heading = document.createElement("strong");
    //   heading.textContent = ship.name;
    //   popupContent.appendChild(heading);

    //   [
    //     ["IMO", ship.imo],
    //     ["Company", ship.company],
    //     ["Status", ship.status],
    //     ["Route", ship.route],
    //   ].forEach(([label, value]) => {
    //     const line = document.createElement("p");
    //     line.textContent = `${label}: ${value}`;
    //     popupContent.appendChild(line);
    //   });

    //   const notice = document.createElement("small");
    //   notice.textContent = "Demonstration position only";
    //   popupContent.appendChild(notice);

    //   const popup = new maplibregl.Popup({
    //     offset: 20,
    //   }).setDOMContent(popupContent);

        const marker = new maplibregl.Marker({
        element: markerElement,
        })
        .setLngLat([ship.longitude, ship.latitude])
        .addTo(map);

      markersRef.current.push(marker);
    });
   }, [ships, expanded, onSelectShip]);

  return (
    <div
      ref={containerRef}
      className="ocean-fleet-map-container"
      aria-label="Interactive vessel map"
    />
  );
}

function FleetMap({
  vessels = [],
  companies = [],
  onShipSelect,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [route, setRoute] = useState("ALL");
  const [selectedShip, setSelectedShip] = useState(null);

  function handleShipSelect(ship) {
  setSelectedShip(ship);
  onShipSelect?.(ship);
}


const mapShips = useMemo(() => {
  return vessels
    .map((vessel) => {
      const port = PORTS[vessel.currentPort];

      // No assigned supported port = no marker.
      if (!port) return null;

      const companyId =
        vessel.companyId && typeof vessel.companyId === "object"
          ? vessel.companyId._id
          : vessel.companyId;

      const registeredCompany = companies.find(
        (company) =>
          String(company._id) === String(companyId)
      );

      return {
        id: vessel._id,
        name: vessel.name,
        imo: String(vessel.imoNumber ?? ""),
        status: vessel.status,
        company: registeredCompany?.name ?? "Unknown Company",

        currentPort: port.name,
        portCode: port.code,
        country: port.country,

        latitude: port.latitude,
        longitude: port.longitude,

        // Voyage data will be connected later.
        route: "",
      };
    })
    .filter(Boolean);
}, [vessels, companies]);

const companyNames = [
  ...new Set(mapShips.map((ship) => ship.company)),
];

const routes = [
  ...new Set(
    mapShips.map((ship) => ship.route).filter(Boolean)
  ),
];

  const filteredShips = useMemo(() => {
    const query = search.trim().toLowerCase();

   return mapShips.filter((ship) => {
      const matchesSearch =
        ship.name.toLowerCase().includes(query) ||
        ship.imo.includes(query);

      return (
        matchesSearch &&
        (company === "ALL" || ship.company === company) &&
        (status === "ALL" || ship.status === status) &&
        (route === "ALL" || ship.route === route)
      );
    });
 }, [mapShips, search, company, status, route]);

  function resetFilters() {
    setSearch("");
    setCompany("ALL");
    setStatus("ALL");
    setRoute("ALL");
  }

  useEffect(() => {
    if (!isExpanded) return;

    function handleEscape(event) {
      if (event.key === "Escape") setIsExpanded(false);
    }

    document.addEventListener("keydown", handleEscape);
    return () =>
      document.removeEventListener("keydown", handleEscape);
  }, [isExpanded]);

  return (
    <>
      {/* ORIGINAL SMALL DASHBOARD MAP */}
      <div className="ocean-fleet-map">
        <MapCanvas
        ships={mapShips}
        onSelectShip={handleShipSelect}
        />
        <button
          type="button"
          className="ocean-map-expand"
          onClick={() => setIsExpanded(true)}
          aria-label="Expand fleet map"
          title="Expand fleet map"
        >
          ⛶
        </button>
      </div>

      {/* FULL-SCREEN MAP */}
      {isExpanded &&
        createPortal(
          <div
            className="ocean-map-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ocean-map-title"
          >
            <div className="ocean-map-panel">
              <header className="ocean-map-panel-header">
                <div>
                  <h2 id="ocean-map-title">Fleet Map</h2>
                  <p>Search and filter registered vessels</p>
                </div>

                <button
                  type="button"
                  className="ocean-map-close"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Close expanded map"
                >
                  ✕
                </button>
              </header>

              <div className="ocean-map-filters">
                <input
                  type="search"
                  placeholder="Search ship name or IMO"
                  aria-label="Search ship name or IMO"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  aria-label="Filter by company"
                >
                  <option value="ALL">All Companies</option>
                  {companyNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  aria-label="Filter by ship status"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="AVAILABLE">Available</option>
                  <option value="SAILING">Sailing</option>
                  <option value="UNDER_MAINTENANCE">
                    Under Maintenance
                  </option>
                  <option value="INACTIVE">Inactive</option>
                </select>

                <select
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  aria-label="Filter by voyage route"
                >
                  <option value="ALL">All Routes</option>
                  {routes.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="ocean-map-reset"
                  onClick={resetFilters}
                >
                  Reset
                </button>
              </div>

              <div className="ocean-map-results">
                Showing {filteredShips.length} of {mapShips.length} assigned vessels
              </div>

              <div className="ocean-map-expanded-canvas">
                <MapCanvas
                    ships={filteredShips}
                    expanded
                    onSelectShip={handleShipSelect}
                />
              </div>

              <div className="ocean-map-footer">
                <span>
                  Demo data only — not live AIS positions
                </span>

                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                >
                  Close Map
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default FleetMap;
