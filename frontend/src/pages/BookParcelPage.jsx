import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { bookParcel, fetchHubs } from '../services/api';
import { calculateEstimatedCharge } from '../utils/chargeCalculator';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [bookedCharge, setBookedCharge] = useState(null);

  // Derived directly during render from form state (never stored in separate useState)
  const estimatedCharge = calculateEstimatedCharge(weightKg, serviceType);

  useEffect(() => {
    let active = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      setHubsError('');
      try {
        const data = await fetchHubs();
        if (!active) return;
        const hubList = data.hubs || [];
        setHubs(hubList);
        const firstOperational = hubList.find((hub) => hub.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (!active) return;
        setHubsError(err.message || 'Failed to load origin hubs.');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setBookedCharge(null);

    const selectedHub = hubs.find((h) => h._id === originHubId);
    if (!selectedHub) {
      setError('Please select an origin hub.');
      return;
    }

    if (!selectedHub.isOperational) {
      setError('Selected origin hub is currently non-operational. Please choose an active hub.');
      return;
    }

    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }

    const numericWeight = Number(weightKg);
    if (!Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
      setError('Parcel weight must be a number between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await bookParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType
        },
        token
      );

      setBookedTrackingId(data.parcel.trackingId);
      setBookedCharge(data.parcel.charge);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="subtitle">
            Select an operational origin hub, enter parcel details, and preview shipping cost instantly.
          </p>
        </div>
      </div>

      <div className="booking-grid">
        <div className="card">
          {hubsLoading ? (
            <LoadingSpinner message="Loading courier hubs..." />
          ) : (
            <>
              {hubsError && (
                <div className="alert alert-error" role="alert">
                  {hubsError}
                </div>
              )}

              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}

              {bookedTrackingId && (
                <div className="alert alert-success" role="status">
                  <strong>Parcel Booked!</strong> Tracking ID:{' '}
                  <span className="tracking-highlight">{bookedTrackingId}</span>
                  {bookedCharge !== null && <span> (Final Charge: ₹{bookedCharge})</span>}.{' '}
                  <Link to="/my-parcels">View in My Parcels</Link>
                </div>
              )}

              <form onSubmit={handleSubmit} className="form" noValidate>
                <div className="form-group">
                  <label htmlFor="origin-hub">Origin Hub</label>
                  <select
                    id="origin-hub"
                    value={originHubId}
                    onChange={(e) => setOriginHubId(e.target.value)}
                    required
                  >
                    <option value="">-- Select Operational Hub --</option>
                    {hubs.map((hub) => (
                      <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                        {hub.name} — {hub.city} ({hub.pincode})
                        {!hub.isOperational ? ' [Non-Operational]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="destination-city">Destination City</label>
                  <input
                    id="destination-city"
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="e.g. Mumbai"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="weight-kg">Weight (kg)</label>
                    <input
                      id="weight-kg"
                      type="number"
                      min="0.1"
                      max="30"
                      step="0.1"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      placeholder="0.1 to 30"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="service-type">Service Type</label>
                    <select
                      id="service-type"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                    >
                      <option value="standard">Standard</option>
                      <option value="express">Express (1.5x Priority)</option>
                    </select>
                  </div>
                </div>

                <div className="estimate-box" aria-live="polite">
                  <span className="estimate-label">Estimated charge: ₹{estimatedCharge}</span>
                  <small className="estimate-hint">
                    Formula: ₹50 base + ₹20/kg ({serviceType === 'express' ? '× 1.5 Express' : 'Standard'})
                  </small>
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? 'Booking Parcel...' : 'Book Parcel'}
                </button>
              </form>
            </>
          )}
        </div>

        <aside className="card info-card">
          <h2>Pricing &amp; Hub Policy</h2>
          <ul className="info-list">
            <li>Base pickup charge: ₹50</li>
            <li>Weight rate: ₹20 per kg (0.1 kg – 30 kg)</li>
            <li>Express multiplier: 1.5× rounded to nearest rupee</li>
            <li>Non-operational hubs cannot accept new bookings</li>
            <li>Final charge is verified by the SwiftParcel server</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
