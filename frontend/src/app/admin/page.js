'use client';

import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ usersCount: 0, groupsCount: 0, reportsCount: 0 });
  const [users, setUsers] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [games, setGames] = useState([]);
  const [reports, setReports] = useState([]);
  const [notification, setNotification] = useState('');
  
  const [newGameName, setNewGameName] = useState('');

  const getToken = () => localStorage.getItem('token');

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  const fetchData = async () => {
    try {
      const token = getToken();
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch Stats
      let res = await fetch('https://13.51.161.117:5000/api/admin/stats', { headers });
      if (res.ok) setStats(await res.json());

      // Fetch Users (using existing route)
      res = await fetch('https://13.51.161.117:5000/api/users', { headers });
      if (res.ok) setUsers(await res.json());

      // Fetch Communities
      res = await fetch('https://13.51.161.117:5000/api/admin/communities', { headers });
      if (res.ok) setCommunities(await res.json());

      // Fetch Games
      res = await fetch('https://13.51.161.117:5000/api/admin/games', { headers });
      if (res.ok) setGames(await res.json());

      // Fetch Reports
      res = await fetch('https://13.51.161.117:5000/api/admin/reports', { headers });
      if (res.ok) setReports(await res.json());

    } catch (err) {
      console.error("Failed to fetch admin data", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` } });
      if (res.ok) {
        showNotification('User deleted');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleVerifyCommunity = async (id) => {
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/admin/communities/${id}/verify`, { method: 'PUT', headers: { Authorization: `Bearer ${getToken()}` } });
      if (res.ok) {
        showNotification('Community verified');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleAddGame = async (e) => {
    e.preventDefault();
    if (!newGameName) return;
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/admin/games`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ name: newGameName })
      });
      if (res.ok) {
        showNotification('Game added');
        setNewGameName('');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteGame = async (id) => {
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/admin/games/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` } });
      if (res.ok) {
        showNotification('Game removed');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleResolveReport = async (id) => {
    try {
      const res = await fetch(`https://13.51.161.117:5000/api/admin/reports/${id}/resolve`, { method: 'PUT', headers: { Authorization: `Bearer ${getToken()}` } });
      if (res.ok) {
        showNotification('Report marked as resolved');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', background: 'var(--background)' }}>
      
      {/* Toast Notification */}
      {notification && (
        <div className="animate-fade-in" style={{ position: 'fixed', top: '2rem', left: '50%', transform: 'translateX(-50%)', background: 'var(--success)', color: 'white', padding: '0.5rem 1.5rem', borderRadius: '2rem', fontWeight: '500', boxShadow: 'var(--shadow-md)', zIndex: 1000 }}>
          {notification}
        </div>
      )}

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="text-gradient">Admin Center</h1>
        <button className="btn btn-secondary">Logout</button>
      </header>

      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Sidebar Nav */}
        <nav style={{ width: '200px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {['overview', 'users', 'communities', 'games', 'reports'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.75rem 1rem',
                textAlign: 'left',
                background: activeTab === tab ? 'var(--primary)' : 'transparent',
                color: activeTab === tab ? 'white' : 'var(--foreground)',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                textTransform: 'capitalize',
                fontWeight: '500'
              }}
            >
              {tab}
            </button>
          ))}
        </nav>

        {/* Main Content Area */}
        <div className="glass-panel" style={{ flex: 1, padding: '2rem' }}>
          
          {activeTab === 'overview' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Platform Overview</h2>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', flex: 1 }}>
                  <h3 style={{ color: 'var(--text-muted)' }}>Total Users</h3>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.usersCount}</p>
                </div>
                <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', flex: 1 }}>
                  <h3 style={{ color: 'var(--text-muted)' }}>Communities</h3>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.groupsCount}</p>
                </div>
                <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', flex: 1 }}>
                  <h3 style={{ color: 'var(--text-muted)' }}>Pending Reports</h3>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--danger)' }}>{stats.reportsCount}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>User Management</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Name</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Email</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Role</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '1rem' }}>{user.name}</td>
                      <td style={{ padding: '1rem' }}>{user.email}</td>
                      <td style={{ padding: '1rem' }}>{user.isAdmin ? 'Admin' : 'User'}</td>
                      <td style={{ padding: '1rem' }}>
                        <button onClick={() => handleDeleteUser(user._id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontWeight: '500' }}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'communities' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Community Verification</h2>
              {communities.length === 0 ? <p>No communities created yet.</p> : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Group Name</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Location</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {communities.map(group => (
                      <tr key={group._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <td style={{ padding: '1rem' }}>{group.name}</td>
                        <td style={{ padding: '1rem' }}>{group.location}</td>
                        <td style={{ padding: '1rem' }}>{group.isVerified ? 'Verified ✓' : 'Unverified'}</td>
                        <td style={{ padding: '1rem' }}>
                          {!group.isVerified && (
                            <button onClick={() => handleVerifyCommunity(group._id)} style={{ background: 'var(--primary)', border: 'none', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '0.25rem', cursor: 'pointer' }}>
                              Verify
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'games' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Game Categories</h2>
              <form onSubmit={handleAddGame} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <input 
                  type="text" 
                  value={newGameName}
                  onChange={(e) => setNewGameName(e.target.value)}
                  placeholder="New game name (e.g., Table Tennis)" 
                  style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'var(--foreground)' }}
                  required
                />
                <button type="submit" className="btn btn-primary">Add Game</button>
              </form>
              
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {games.map(game => (
                  <li key={game._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                    <span>{game.name}</span>
                    <button onClick={() => handleDeleteGame(game._id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>Remove</button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'reports' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Misuse Reports</h2>
              {reports.length === 0 ? <p>No reports to show.</p> : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Reporter</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Reported User</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Reason</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map(report => (
                      <tr key={report._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <td style={{ padding: '1rem' }}>{report.reporterName}</td>
                        <td style={{ padding: '1rem' }}>{report.reportedUserEmail}</td>
                        <td style={{ padding: '1rem' }}>{report.reason}</td>
                        <td style={{ padding: '1rem', color: report.status === 'Resolved' ? 'var(--success)' : 'var(--danger)' }}>{report.status}</td>
                        <td style={{ padding: '1rem' }}>
                          {report.status === 'Pending' && (
                            <button onClick={() => handleResolveReport(report._id)} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: '500' }}>
                              Resolve
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
