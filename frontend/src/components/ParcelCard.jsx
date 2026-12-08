const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1e40af', border: '1px solid #93c5fd' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c', border: '1px solid #fdba74' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#6b21a8', border: '1px solid #d8b4fe' },
  delivered: { backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </div>

      <div>
        <span className="status-pill" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-details">
        <div>
          <strong>Destination:</strong> {destinationCity}
        </div>
        <div>
          <strong>Weight:</strong> {weightKg} kg
        </div>
        <div>
          <strong>Service:</strong> {serviceType}
        </div>
        <div>
          <strong>Charge:</strong> ₹{charge}
        </div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}

export default ParcelCard;
