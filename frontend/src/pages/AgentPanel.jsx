import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { fetchHubs, toggleHubOperational, updateParcelStatus } from '../services/api';

const DELIVERY_STATUSES = ['in-transit', 'out-for-delivery', 'delivered'];

function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelIdentifier, setParcelIdentifier] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [updatingParcel, setUpdatingParcel] = useState(false);
  const [parcelMessage, setParcelMessage] = useState('');
  const [parcelError, setParcelError] = useState('');
  const [updatedParcel, setUpdatedParcel] = useState(null);

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubMessage, setHubMessage] = useState('');
  const [hubError, setHubError] = useState('');

  useEffect(() => {
    let active = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const data = await fetchHubs();
        if (active) {
          setHubs(data.hubs || []);
        }
      } catch (err) {
        if (active) {
          setHubError(err.message || 'Unable to load hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setParcelMessage('');
    setParcelError('');
    setUpdatedParcel(null);

    if (!parcelIdentifier.trim()) {
      setParcelError('Enter a Parcel ID or Tracking ID (e.g. SP1733...).');
      return;
    }

    setUpdatingParcel(true);
    try {
      const data = await updateParcelStatus(parcelIdentifier.trim(), nextStatus, token);
      setUpdatedParcel(data.parcel);
      setParcelMessage(data.message || 'Parcel status updated successfully.');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setParcelError(err.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingParcel(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setHubMessage('');
    setHubError('');
    try {
      const data = await toggleHubOperational(hubId, token);
      setHubs((prev) => prev.map((hub) => (hub._id === data.hub._id ? data.hub : hub)));
      setHubMessage(data.message);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setHubError(err.message || 'Failed to update hub status.');
    }
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <h1>Agent Operations Panel</h1>
        <p className="subtitle">
          Advance parcel delivery stages and manage regional hub operational status.
        </p>
      </div>

      <div className="agent-grid">
        <div className="card">
          <h2>Update Parcel Status</h2>
          <p className="card-desc">
            Move parcels sequentially: booked → in-transit → out-for-delivery → delivered.
          </p>

          {parcelError && (
            <div className="alert alert-error" role="alert">
              {parcelError}
            </div>
          )}
          {parcelMessage && (
            <div className="alert alert-success" role="status">
              {parcelMessage}
            </div>
          )}

          <form onSubmit={handleStatusUpdate} className="form">
            <div className="form-group">
              <label htmlFor="agent-parcel-id">Parcel ID or Tracking ID</label>
              <input
                id="agent-parcel-id"
                type="text"
                value={parcelIdentifier}
                onChange={(e) => setParcelIdentifier(e.target.value)}
                placeholder="Enter Parcel _id or Tracking ID (e.g. SP1733...)"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="agent-next-status">Next Delivery Status</label>
              <select
                id="agent-next-status"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {DELIVERY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={updatingParcel}>
              {updatingParcel ? 'Updating Status...' : 'Advance Parcel Status'}
            </button>
          </form>

          {updatedParcel && (
            <div className="agent-result-box">
              <div>
                <strong>{updatedParcel.trackingId}</strong> → {updatedParcel.destinationCity}
              </div>
              <StatusBadge status={updatedParcel.status} />
            </div>
          )}
        </div>

        <div className="card">
          <h2>Hub Operational Control</h2>
          <p className="card-desc">
            Toggling a hub invalidates the server hub cache so customers see updated availability.
          </p>

          {hubError && (
            <div className="alert alert-error" role="alert">
              {hubError}
            </div>
          )}
          {hubMessage && (
            <div className="alert alert-success" role="status">
              {hubMessage}
            </div>
          )}

          {hubsLoading ? (
            <LoadingSpinner message="Loading hubs..." />
          ) : (
            <ul className="hub-list">
              {hubs.map((hub) => (
                <li key={hub._id} className="hub-item">
                  <div>
                    <strong>{hub.name}</strong>
                    <div className="hub-meta">
                      {hub.city} — {hub.pincode}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${hub.isOperational ? 'btn-success-outline' : 'btn-danger-outline'}`}
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    {hub.isOperational ? 'Operational' : 'Non-Operational'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default AgentPanel;
