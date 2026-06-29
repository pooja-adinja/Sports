'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [notification, setNotification] = useState('');
  const [requests, setRequests] = useState([]);
  const [notificationsData, setNotificationsData] = useState([]);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [formData, setFormData] = useState({ game: '', location: '', time: '', isRecurring: false, recurringFrequency: '' });
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef([]);

  const getToken = () => localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  const fetchRequests = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await fetch('https://13.51.161.117:5000/api/play-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        // Geocode locations using OpenStreetMap Nominatim (free, no key needed)
        const withCoords = await Promise.all(
          data.map(async (req) => {
            try {
              const geoRes = await fetch(
                `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(req.location)}&format=json&limit=1`,
                { headers: { 'Accept-Language': 'en' } }
              );
              const geoData = await geoRes.json();
              if (geoData && geoData[0]) {
                return { ...req, lat: parseFloat(geoData[0].lat), lng: parseFloat(geoData[0].lon) };
              }
            } catch (_) {}
            // Fallback: scatter around Delhi if geocoding fails
            return {
              ...req,
              lat: 28.7041 + (Math.random() - 0.5) * 0.05,
              lng: 77.1025 + (Math.random() - 0.5) * 0.05,
            };
          })
        );
        setRequests(withCoords);
      }

      const notifRes = await fetch('https://13.51.161.117:5000/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (notifRes.ok) {
        setNotificationsData(await notifRes.json());
      }
    } catch (err) {
      console.error('Error fetching data', err);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  // Initialize Leaflet map after component mounts
  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    // Dynamically load Leaflet CSS and JS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      const L = window.L;
      const map = L.map(mapRef.current).setView([28.7041, 77.1025], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      leafletMapRef.current = map;
      setLeafletLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Update markers whenever requests change
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !window.L || !leafletLoaded) return;

    const L = window.L;
    // Clear old markers
    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    const validRequests = requests.filter(r => r.lat && r.lng);
    validRequests.forEach(req => {
      const marker = L.marker([req.lat, req.lng])
        .addTo(map)
        .bindPopup(`<b>${req.game}</b><br/>${req.location}<br/><small>${req.time}</small>`);
      markersRef.current.push(marker);
    });

    if (validRequests.length > 0) {
      const bounds = L.latLngBounds(validRequests.map(r => [r.lat, r.lng]));
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [requests, leafletLoaded]);

  const handlePostRequest = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/play-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        showToast('Your play request has been posted!');
        setShowPostModal(false);
        setFormData({ game: '', location: '', time: '', isRecurring: false, recurringFrequency: '' });
        fetchRequests();
      }
    } catch (err) { console.error(err); }
  };

  const handleJoinRequest = async (id) => {
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/play-requests/${id}/join`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (res.ok) {
        showToast('Successfully joined the session!');
        fetchRequests();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>

      {/* Toast */}
      {notification && (
        <div className="animate-fade-in" style={{ position: 'fixed', top: '1.5rem', left: '50%', transform: 'translateX(-50%)', background: 'var(--success)', color: 'white', padding: '0.5rem 1.5rem', borderRadius: '2rem', fontWeight: '500', boxShadow: 'var(--shadow-md)', zIndex: 9999 }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <header className="glass-panel" style={{ margin: '1rem', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
        <h1 className="text-gradient" style={{ fontSize: '1.5rem', margin: 0 }}>PartnerFinder Feed</h1>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <button onClick={async () => {
              setShowNotificationsMenu(!showNotificationsMenu);
              if (!showNotificationsMenu && notificationsData.some(n => !n.isRead)) {
                try {
                  await fetch('https://13.51.161.117:5000/api/notifications/read', { method: 'PUT', headers: { Authorization: `Bearer ${getToken()}` } });
                  setNotificationsData(notificationsData.map(n => ({ ...n, isRead: true })));
                } catch (e) {}
              }
            }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', position: 'relative' }}>
              🔔
              {notificationsData.filter(n => !n.isRead).length > 0 && (
                <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--danger)', color: 'white', borderRadius: '50%', padding: '0.1rem 0.4rem', fontSize: '0.7rem', fontWeight: 'bold' }}>
                  {notificationsData.filter(n => !n.isRead).length}
                </span>
              )}
            </button>
            {showNotificationsMenu && (
              <div className="glass-panel" style={{ position: 'absolute', top: '2.5rem', right: 0, width: '300px', padding: '1rem', zIndex: 1000 }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Notifications</h3>
                {notificationsData.length === 0 ? <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No new notifications.</p> : (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {notificationsData.map(n => (
                      <li key={n._id} style={{ padding: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.9rem', color: n.isRead ? 'var(--text-muted)' : 'var(--foreground)' }}>
                        {n.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button onClick={() => router.push('/communities')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Community Hub</button>
          <button onClick={() => setShowPostModal(true)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Post Request</button>
          <button onClick={handleLogout} className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', border: '1px solid var(--danger)', color: 'var(--danger)', background: 'transparent' }}>Logout</button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', gap: '1rem', padding: '0 1rem 1rem 1rem', overflow: 'hidden' }}>

        {/* Left: Feed */}
        <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', paddingRight: '0.5rem' }}>
          <h2 style={{ margin: 0 }}>Nearby Play Requests</h2>

          {requests.length === 0
            ? <p>No open play requests. Be the first to post one!</p>
            : requests.map(req => (
              <div key={req._id} className="glass-panel hover-lift" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary)' }}>{req.game}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Posted by {req.organizer?.name || 'Unknown'}</p>
                  </div>
                  {req.isRecurring && (
                    <span style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary)', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.8rem', fontWeight: '600' }}>
                      🔄 {req.recurringFrequency}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <span>📍 {req.location}</span>
                  <span>⏰ {req.time}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{req.participants.length} joined</span>
                  <button onClick={() => handleJoinRequest(req._id)} className="btn btn-secondary">Join Session</button>
                </div>
              </div>
            ))}
        </div>

        {/* Right: Leaflet Map */}
        <div className="glass-panel" style={{ flex: '1.5', position: 'relative', overflow: 'hidden', minHeight: '400px' }}>
          <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: '1rem', minHeight: '400px' }} />
        </div>
      </main>

      {/* Post Request Modal */}
      {showPostModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="glass-panel" style={{ width: '400px', padding: '2rem' }}>
            <h2 style={{ marginTop: 0 }}>Post Play Request</h2>
            <form onSubmit={handlePostRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input type="text" placeholder="Game (e.g. Chess, Badminton)" value={formData.game} onChange={e => setFormData({ ...formData, game: e.target.value })} required style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)' }} />
              <input type="text" placeholder="Location (e.g. Connaught Place, Delhi)" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)' }} />
              <input type="text" placeholder="Time (e.g. Today at 5PM)" value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} required style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)' }} />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={formData.isRecurring} onChange={e => setFormData({ ...formData, isRecurring: e.target.checked })} />
                Recurring Session?
              </label>

              {formData.isRecurring && (
                <input type="text" placeholder="Frequency (e.g. Every Sunday)" value={formData.recurringFrequency} onChange={e => setFormData({ ...formData, recurringFrequency: e.target.value })} required style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)' }} />
              )}

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Post</button>
                <button type="button" onClick={() => setShowPostModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}