import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const FORWARD_STATUSES = ['checked-in', 'in-consultation', 'completed'];

const DoctorPanel = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointmentId, setAppointmentId] = useState('');
  const [targetStatus, setTargetStatus] = useState('checked-in');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusResult, setStatusResult] = useState(null);
  const [statusError, setStatusError] = useState('');

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorMessage, setDoctorMessage] = useState('');

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      setDoctorsLoading(true);
      try {
        const data = await apiRequest('/doctors');
        if (active) {
          setDoctors(data.doctors || []);
        }
      } catch (err) {
        if (active) {
          setDoctorMessage(err.message || 'Unable to load doctor directory.');
        }
      } finally {
        if (active) {
          setDoctorsLoading(false);
        }
      }
    };
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusError('');
    setStatusResult(null);

    if (!appointmentId.trim()) {
      setStatusError('Please enter the Appointment ID to update.');
      return;
    }

    setStatusLoading(true);
    try {
      const data = await apiRequest(`/appointments/${appointmentId.trim()}/status`, {
        method: 'PATCH',
        token,
        body: { status: targetStatus },
      });
      setStatusResult(data.appointment);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setStatusError(err.message || 'Failed to update appointment status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleToggleAvailability = async (doctor) => {
    setDoctorMessage('');
    try {
      const data = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
        body: { isAvailable: !doctor.isAvailable },
      });
      setDoctors((prev) => prev.map((d) => (d._id === doctor._id ? data.doctor : d)));
      setDoctorMessage(
        `${data.doctor.name} marked as ${data.doctor.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setDoctorMessage(err.message || 'Failed to update doctor availability.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Doctor Panel</h1>
        <p>Manage patient consultation workflow and clinic availability (doctor authorization enforced).</p>
      </div>

      <div className="doctor-grid">
        <div className="panel-card">
          <h2>Update Appointment Status</h2>
          <p className="muted-text">
            Forward-only transitions: <code>booked → checked-in → in-consultation → completed</code>
          </p>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusResult && (
            <div className="alert alert-success">
              Updated <strong>{statusResult.appointmentNo}</strong> to{' '}
              <strong>{statusResult.status}</strong>.
            </div>
          )}

          <form onSubmit={handleStatusUpdate} className="form-stack">
            <div className="form-group">
              <label htmlFor="appointmentId">Appointment MongoDB ID</label>
              <input
                id="appointmentId"
                type="text"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Paste 24-character Appointment _id"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="targetStatus">Next Status</label>
              <select
                id="targetStatus"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
              >
                {FORWARD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={statusLoading}>
              {statusLoading ? 'Updating…' : 'Update Status'}
            </button>
          </form>
        </div>

        <div className="panel-card">
          <h2>Doctor Availability Controls</h2>
          <p className="muted-text">
            Toggling availability calls <code>PATCH /api/v1/doctors/:id</code> and invalidates{' '}
            <code>doctors:all</code> cache.
          </p>

          {doctorMessage && <div className="alert alert-info">{doctorMessage}</div>}

          {doctorsLoading ? (
            <div className="loading-state">Loading doctors…</div>
          ) : (
            <div className="doctor-list">
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-row">
                  <div>
                    <strong>{doc.name}</strong>
                    <div className="muted-text">
                      {doc.specialization} · Rs. {doc.consultationFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(doc)}
                    className={`btn btn-sm ${doc.isAvailable ? 'btn-outline' : 'btn-primary'}`}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DoctorPanel;
