import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

function AgentPanel() {
  const { role, token } = useAuth();
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Status update failed.');
        return;
      }

      setMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch {
      setError('Unable to reach server.');
    }
  };

  return (
    <section className="card" aria-labelledby="agent-heading">
      <h1 id="agent-heading" style={{ marginTop: 0 }}>
        Delivery Agent Panel
      </h1>
      <p style={{ color: '#475569' }}>
        Status updates workspace — move parcels forward in order:{' '}
        <code>booked → in-transit → out-for-delivery → delivered</code>.
      </p>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="alert-success" role="status">
          {message}
        </div>
      )}

      <form onSubmit={handleStatusUpdate} style={{ maxWidth: '420px' }}>
        <div className="form-group">
          <label htmlFor="parcelId">Parcel MongoDB ID</label>
          <input
            id="parcelId"
            type="text"
            value={parcelId}
            onChange={(e) => setParcelId(e.target.value)}
            placeholder="Paste parcel _id"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="nextStatus">Next Status</label>
          <select
            id="nextStatus"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
          >
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
          </select>
        </div>

        <button type="submit" className="btn-primary">
          Update Parcel Status
        </button>
      </form>
    </section>
  );
}

export default AgentPanel;
