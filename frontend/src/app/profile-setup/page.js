'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfileSetup() {
  const [formData, setFormData] = useState({
    skillLevel: '',
    availability: '',
    location: '',
  });
  const [selectedGames, setSelectedGames] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const gamesList = ['Chess', 'Carrom', 'Badminton', 'Table Tennis', 'Cricket', 'Football', 'Cards'];

  const toggleGame = (game) => {
    setSelectedGames(function(prev) {
      if (prev.includes(game)) {
        return prev.filter(function(g) { return g !== game; });
      }
      return prev.concat([game]);
    });
  };

  const handleSubmit = async function(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = localStorage.getItem('token');

    if (!token) {
      router.push('/login');
      return;
    }

    let res;
    let data;

    try {
      res = await fetch('https://13.51.161.117:5000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
        },
        body: JSON.stringify({
          skillLevel: formData.skillLevel,
          availability: formData.availability,
          location: formData.location,
          preferredGames: selectedGames,
        }),
      });
    } catch (networkErr) {
      setError('Cannot reach server. Make sure the backend is running on port 5000.');
      setLoading(false);
      return;
    }

    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }

    setLoading(false);

    if (res.ok) {
      router.push('/dashboard');
    } else if (res.status === 401) {
      localStorage.removeItem('token');
      setError('Session expired. Please log in again.');
    } else {
      setError(data.message || 'Failed to save profile. Please try again.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-panel animate-fade-in" style={{ padding: '3rem', width: '100%', maxWidth: '600px' }}>
        <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Complete Your Profile</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem' }}>Tell us what you play and when you are available.</p>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
            {error}
            {error.includes('expired') && (
              <div style={{ marginTop: '0.5rem' }}>
                <a href="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Click here to log in again</a>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          <div>
            <label style={{ display: 'block', fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '500' }}>Games You Play</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {gamesList.map(function(game) {
                var selected = selectedGames.includes(game);
                return (
                  <button
                    type="button"
                    key={game}
                    onClick={function() { toggleGame(game); }}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '2rem',
                      border: '1px solid ' + (selected ? 'var(--primary)' : 'var(--glass-border)'),
                      background: selected ? 'var(--primary)' : 'var(--surface)',
                      color: selected ? '#fff' : 'var(--foreground)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {game}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '500' }}>Skill Level</label>
            <select
              required
              value={formData.skillLevel}
              onChange={function(e) { setFormData({ skillLevel: e.target.value, availability: formData.availability, location: formData.location }); }}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)', outline: 'none' }}
            >
              <option value="" disabled>Select your level</option>
              <option value="beginner">Beginner - Just for fun</option>
              <option value="intermediate">Intermediate - I know the rules well</option>
              <option value="advanced">Advanced - Competitive player</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '500' }}>Availability (e.g. Weekends, Evenings)</label>
            <input
              type="text"
              required
              value={formData.availability}
              onChange={function(e) { setFormData({ skillLevel: formData.skillLevel, availability: e.target.value, location: formData.location }); }}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)', outline: 'none' }}
              placeholder="Weekends after 5 PM"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '500' }}>Primary Playing Location</label>
            <select
              required
              value={formData.location}
              onChange={function(e) { setFormData({ skillLevel: formData.skillLevel, availability: formData.availability, location: e.target.value }); }}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)', outline: 'none' }}
            >
              <option value="" disabled>Select location type</option>
              <option value="home">Home</option>
              <option value="society">Society Clubhouse</option>
              <option value="ground">Local Ground / Court</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary hover-lift"
            style={{ width: '100%', marginTop: '1rem', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save & Continue to Dashboard'}
          </button>

        </form>
      </div>
    </div>
  );
}