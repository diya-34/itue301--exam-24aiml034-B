import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const getTodayISO = () => new Date().toISOString().split('T')[0];

const BookAppointmentPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const data = await apiRequest('/doctors');
        if (!active) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctor(firstAvailable._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load doctors.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    };

    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee directly during render (no separate fee state)
  const selectedDoctor = doctors.find((d) => d._id === doctor) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedInfo(null);

    if (!doctor) {
      setError('Please select a doctor.');
      return;
    }
    if (!date) {
      setError('Please choose an appointment date.');
      return;
    }
    if (date < getTodayISO()) {
      setError('Appointment date cannot be in the past.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        },
      });
      setBookedInfo(data.appointment);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book Clinic Appointment</h1>
        <p>Select a specialist, date, time slot, and consultation mode.</p>
      </div>

      <div className="booking-grid">
        <div className="panel-card">
          {loadingDoctors ? (
            <div className="loading-state">Loading available doctors…</div>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack">
              {error && <div className="alert alert-error">{error}</div>}
              {bookedInfo && (
                <div className="alert alert-success">
                  <strong>Appointment Confirmed!</strong> Reference:{' '}
                  <code>{bookedInfo.appointmentNo}</code> (ID: <code>{bookedInfo._id}</code>) — Fee:
                  Rs. {bookedInfo.fee}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="doctor">Doctor</label>
                <select
                  id="doctor"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  required
                >
                  <option value="">-- Select Doctor --</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (Rs. {doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="date">Appointment Date</label>
                  <input
                    id="date"
                    type="date"
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="timeSlot">Time Slot</label>
                  <select
                    id="timeSlot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    required
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Visit Type</label>
                <div className="visit-toggle">
                  <label className={`radio-card ${visitType === 'in-person' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="visitType"
                      value="in-person"
                      checked={visitType === 'in-person'}
                      onChange={(e) => setVisitType(e.target.value)}
                    />
                    <span>In-Person Clinic Visit</span>
                    <small>100% consultation fee</small>
                  </label>

                  <label className={`radio-card ${visitType === 'video' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="visitType"
                      value="video"
                      checked={visitType === 'video'}
                      onChange={(e) => setVisitType(e.target.value)}
                    />
                    <span>Video Consultation</span>
                    <small>20% discount (80% fee)</small>
                  </label>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                {submitting ? 'Booking Appointment…' : 'Confirm Appointment'}
              </button>
            </form>
          )}
        </div>

        <aside className="summary-card">
          <h2>Fee Summary</h2>
          {selectedDoctor ? (
            <div className="summary-body">
              <div className="summary-row">
                <span>Specialist</span>
                <strong>{selectedDoctor.name}</strong>
              </div>
              <div className="summary-row">
                <span>Department</span>
                <span>{selectedDoctor.specialization}</span>
              </div>
              <div className="summary-row">
                <span>Availability</span>
                <span className={selectedDoctor.isAvailable ? 'text-green' : 'text-red'}>
                  {selectedDoctor.isAvailable ? 'Available' : 'Currently Unavailable'}
                </span>
              </div>
              <div className="summary-row">
                <span>Base Fee</span>
                <span>Rs. {selectedDoctor.consultationFee}</span>
              </div>
              <div className="summary-row">
                <span>Visit Mode</span>
                <span className="capitalize">{visitType}</span>
              </div>
              <hr className="summary-divider" />
              <div className="summary-total">
                <span>Payable Fee</span>
                <strong>Rs. {payableFee}</strong>
              </div>
            </div>
          ) : (
            <p className="muted-text">Select a doctor to preview the live consultation fee.</p>
          )}
        </aside>
      </div>
    </section>
  );
};

export default BookAppointmentPage;
