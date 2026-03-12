import React, { useState } from 'react';
import { C, btn, Avatar } from './UI';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ page, setPage, openModal }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLink = (id, label) => (
    <button
      onClick={() => setPage(id)}
      style={{ background:'none', border:'none', color: page === id ? C.accent : C.ink2, fontWeight: page === id ? 700 : 500, fontSize:14, cursor:'pointer', padding:'6px 4px', borderBottom: page === id ? `2px solid ${C.accent}` : '2px solid transparent', transition:'.2s' }}>
      {label}
    </button>
  );

  const handleDashboard = () => {
    if (user?.role === 'admin')      setPage('dash-admin');
    else if (user?.role === 'client') setPage('dash-client');
    else                              setPage('dash-freelancer');
  };

  return (
    <nav style={{ position:'sticky', top:0, zIndex:100, background: `${C.bg2}ee`, backdropFilter:'blur(12px)', borderBottom:`1px solid ${C.border}`, padding:'0 24px', height:64, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
      {/* Logo */}
      <button onClick={() => setPage('landing')} style={{ background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontSize:22, fontWeight:900, fontFamily:'Syne,sans-serif', color: C.accent }}>⛓</span>
        <span style={{ fontSize:18, fontWeight:800, fontFamily:'Syne,sans-serif', color: C.ink }}>TrustWork</span>
      </button>

      {/* Nav links */}
      <div style={{ display:'flex', gap:24, alignItems:'center' }}>
        {navLink('landing',    'Home')}
        {navLink('howitworks','How It Works')}
        {navLink('findwork',  'Find Work')}
        {navLink('findtalent','Find Talent')}
        {navLink('contact',   'Contact')}
      </div>

      {/* Auth */}
      <div style={{ display:'flex', gap:10, alignItems:'center' }}>
        {user ? (
          <>
            <button onClick={handleDashboard} style={{ ...btn.secondary, padding:'8px 16px', fontSize:13 }}>Dashboard</button>
            <div style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer' }} onClick={() => setMenuOpen(!menuOpen)}>
              <Avatar name={user.name} size={34} />
            </div>
            {menuOpen && (
              <div style={{ position:'absolute', top:68, right:16, background: C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:'8px 0', minWidth:180, boxShadow:'0 8px 32px rgba(0,0,0,0.4)', zIndex:200 }}>
                <div style={{ padding:'10px 16px', fontSize:13, color: C.ink2 }}>{user.name}<br/><span style={{ color: C.ink3, fontSize:12 }}>{user.role}</span></div>
                <hr style={{ border:'none', borderTop:`1px solid ${C.border}`, margin:'4px 0' }} />
                <button onClick={() => { handleDashboard(); setMenuOpen(false); }} style={{ ...btn.ghost, width:'100%', textAlign:'left', padding:'10px 16px' }}>📊 Dashboard</button>
                <button onClick={() => { logout(); setMenuOpen(false); }} style={{ ...btn.ghost, width:'100%', textAlign:'left', padding:'10px 16px', color: C.red }}>🚪 Log Out</button>
              </div>
            )}
          </>
        ) : (
          <>
            <button onClick={() => openModal('login')}    style={{ ...btn.ghost }}>Log In</button>
            <button onClick={() => openModal('register')} style={{ ...btn.primary, padding:'8px 18px' }}>Get Started</button>
          </>
        )}
      </div>
    </nav>
  );
}
