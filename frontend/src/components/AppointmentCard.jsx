import React from 'react';

const STATUS_CLASS_MAP = {
  booked: 'badge-booked',
  'checked-in': 'badge-checked-in',
  'in-consultation': 'badge-in-consultation',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
};

/**
 * Formats an ISO date string or Date object into DD/MM/YYYY using UTC components
 * to preserve midnight UTC appointment dates across timezones.
 */
const formatDateDDMMYYYY = (dateValue) => {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Presentational appointment card component. Does not invoke APIs directly.
 */
const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const statusBadgeClass = STATUS_CLASS_MAP[status] || 'badge-cancelled';

  return (
    <article className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className={`status-badge ${statusBadgeClass}`}>{status}</span>
        </div>
      </div>

      <dl className="card-details">
        <div>
          <dt>Date</dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>
        <div>
          <dt>Time Slot</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit Type</dt>
          <dd className="capitalize">{visitType}</dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>Rs. {fee}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
};

export default AppointmentCard;
