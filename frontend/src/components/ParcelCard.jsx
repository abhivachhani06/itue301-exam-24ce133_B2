import StatusBadge from './StatusBadge';

/**
 * Presentational card component for rendering a parcel.
 * Never performs API calls directly; delegates cancellation to onCancel(trackingId).
 */
function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHubName
}) {
  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>
        <div className="parcel-badges">
          {isExpress && <span className="express-tag">EXPRESS</span>}
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="parcel-label">Destination</span>
          <span className="parcel-value">{destinationCity}</span>
        </div>

        {originHubName && (
          <div className="parcel-detail">
            <span className="parcel-label">Origin Hub</span>
            <span className="parcel-value">{originHubName}</span>
          </div>
        )}

        <div className="parcel-detail">
          <span className="parcel-label">Weight</span>
          <span className="parcel-value">{weightKg} kg</span>
        </div>

        <div className="parcel-detail">
          <span className="parcel-label">Service Type</span>
          <span className="parcel-value parcel-capitalize">{serviceType}</span>
        </div>

        <div className="parcel-detail">
          <span className="parcel-label">Charge</span>
          <span className="parcel-value parcel-charge">₹{charge}</span>
        </div>
      </div>

      {canCancel && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
