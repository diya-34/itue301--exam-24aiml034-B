import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';

const STATUS_FILTERS = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_TYPE_FILTERS = ['All', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    const fetchMyAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/my', { token });
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchMyAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((appt) => appt.appointmentNo === appointmentNo);
    if (!target) return;

    setActionFeedback('');
    setError('');
    try {
      const data = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      // Update local state directly from API response without refetching
      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? data.appointment : item))
      );
      setActionFeedback(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionFeedback(err.message || 'Could not cancel appointment.');
    }
  };

  // Combine both filters purely on already-fetched client state
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus = statusFilter === 'All' || appt.status === statusFilter;
    const matchesVisitType = visitTypeFilter === 'All' || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>My Appointments</h1>
        <p>Track upcoming visits, filter by status or mode, and cancel booked slots.</p>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_FILTERS.map((vt) => (
              <option key={vt} value={vt}>
                {vt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-count">
          Showing <strong>{filteredAppointments.length}</strong> of {appointments.length}
        </div>
      </div>

      {actionFeedback && <div className="alert alert-info">{actionFeedback}</div>}

      {loading && <div className="loading-state">Loading your appointments…</div>}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">
          <p>No appointments match the selected filters.</p>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Unknown Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default MyAppointmentsPage;
