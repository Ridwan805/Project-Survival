
import "./ShipDetails.css";

function ShipDetails({ ship, onClose }) {
  if (!ship) return null;

  const departure =
    ship.departurePort && ship.departureTime
      ? `${ship.departurePort} at ${ship.departureTime}`
      : "—";

  const delay = ship.currentDelay ?? "—";

  const temperature =
    ship.airTemperature != null &&
    ship.seaTemperature != null
      ? `${ship.airTemperature}°C / ${ship.seaTemperature}°C`
      : "— / —";

  return (
    <section
      className="ocean-ship-details"
      aria-label={`Details for ${ship.name}`}
    >
      <div className="ocean-ship-details-cell">
        <span>Ship Name</span>
        <strong>{ship.name}</strong>
      </div>

      <div className="ocean-ship-details-cell">
        <span>Left</span>
        <strong>{departure}</strong>
      </div>

      <div className="ocean-ship-details-cell">
        <span>Current Delay</span>
        <strong>{delay}</strong>
      </div>

      <div className="ocean-ship-details-cell">
        <span>Current Port</span>
        <strong>{ship.currentPort ?? "—"}</strong>
    </div>

      <div className="ocean-ship-details-cell">
        <span>Temperature (Air/Sea)</span>
        <strong>{temperature}</strong>
      </div>

      <button
        type="button"
        className="ocean-ship-details-close"
        onClick={onClose}
        aria-label="Close ship details"
      >
        ×
      </button>
    </section>
  );
}

export default ShipDetails;
