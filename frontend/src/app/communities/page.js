'use client';

import { useState, useEffect } from 'react';

export default function Communities() {
  const [communities, setCommunities] = useState([]);
  const [notification, setNotification] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', location: '' });
  const [currentUserId, setCurrentUserId] = useState(null);

  const getToken = () => localStorage.getItem('token');

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  const fetchCommunities = async () => {
    try {
      const token = getToken();
      if (!token) return;

      // Quick hack to get current user ID from JWT payload without a dedicated endpoint for MVP
      const payload = JSON.parse(atob(token.split('.')[1]));
      setCurrentUserId(payload.id);

      const res = await fetch('https://13.51.161.117:5000/api/communities', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setCommunities(await res.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchCommunities(); }, []);

  const handleJoin = async (id) => {
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/communities/${id}/join`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (res.ok) {
        showToast('Successfully joined the community!');
        fetchCommunities();
      }
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/communities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        showToast('Community created successfully!');
        setShowCreateModal(false);
        setFormData({ name: '', description: '', location: '' });
        fetchCommunities();
      }
    } catch (err) { console.error(err); }
  };

  const handleRemoveMember = async (communityId, userId) => {
    if (!confirm('Remove this member?')) return;
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/communities/${communityId}/members/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (res.ok) {
        showToast('Member removed.');
        fetchCommunities();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', background: 'var(--background)' }}>
      {notification && (
        <div className="animate-fade-in" style={{ position: 'fixed', top: '2rem', left: '50%', transform: 'translateX(-50%)', background: 'var(--success)', color: 'white', padding: '0.5rem 1.5rem', borderRadius: '2rem', fontWeight: '500', zIndex: 1000 }}>
          {notification}
        </div>
      )}

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="text-gradient">Community Hub</h1>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">Create a Group</button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
        {communities.map(group => {
          const isOrganizer = group.organizer && group.organizer._id === currentUserId;
          const isMember = group.members && group.members.some(m => m._id === currentUserId);

          return (
            <div key={group._id} className="glass-panel hover-lift" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{group.name}</h2>
                  {group.isVerified && <span style={{ color: 'var(--primary)', fontSize: '0.8rem', background: 'rgba(99, 102, 241, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '1rem' }}>Verified ✓</span>}
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.5rem 0' }}>📍 {group.location}</p>
                <p style={{ fontSize: '0.95rem' }}>{group.description}</p>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.5rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-muted)' }}>Members ({group.members?.length || 0})</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', maxHeight: '100px', overflowY: 'auto' }}>
                  {group.members?.map(member => (
                    <li key={member._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span>{member.name} {group.organizer?._id === member._id && '(Organizer)'}</span>
                      {isOrganizer && group.organizer._id !== member._id && (
                        <button onClick={() => handleRemoveMember(group._id, member._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.8rem' }}>Remove</button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {!isMember && !isOrganizer && (
                <button onClick={() => handleJoin(group._id)} className="btn btn-secondary" style={{ marginTop: 'auto' }}>Join Community</button>
              )}
              {isMember && !isOrganizer && (
                <div style={{ marginTop: 'auto', textAlign: 'center', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem' }}>You are a member</div>
              )}
              {isOrganizer && (
                <div style={{ marginTop: 'auto', textAlign: 'center', padding: '0.5rem', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--primary)', borderRadius: '0.5rem', fontWeight: 'bold' }}>You are the Organizer</div>
              )}
            </div>
          );
        })}
      </div>

      {showCreateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="glass-panel" style={{ width: '400px', padding: '2rem' }}>
            <h2 style={{ marginTop: 0 }}>Create a Group</h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input type="text" placeholder="Group Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required className="form-input" style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)' }} />
              <input type="text" placeholder="Location" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required className="form-input" style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)' }} />
              <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required className="form-input" style={{ padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--foreground)', minHeight: '100px' }} />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create</button>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
