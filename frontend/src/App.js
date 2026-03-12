import React, { useState, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar    from './components/Navbar';
import AuthModal from './components/AuthModal';
import { Toast } from './components/UI';

import LandingPage   from './pages/LandingPage';
import FindWorkPage  from './pages/FindWorkPage';
import FindTalentPage from './pages/FindTalentPage';
import { HowItWorksPage, ContactPage } from './pages/StaticPages';
import { AdminDash, ClientDash, FreelancerDash } from './pages/Dashboards';

function AppInner() {
  const { user, logout } = useAuth();
  const [page,  setPage]  = useState('landing');
  const [modal, setModal] = useState(null); // 'login' | 'register' | null
  const [toast, setToast] = useState({ msg: '', show: false });
  const toastRef = useRef(null);

  const showToast = (msg) => {
    setToast({ msg, show: true });
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 3500);
  };

  const handleLoginSuccess = (role) => {
    setModal(null);
    if      (role === 'admin')  setPage('dash-admin');
    else if (role === 'client') setPage('dash-client');
    else                        setPage('dash-freelancer');
    showToast(`✅ Welcome back!`);
  };

  const handleLogout = () => {
    logout();
    setPage('landing');
    showToast('👋 Logged out.');
  };

  const isDash = page.startsWith('dash-');

  return (
    <>
      {!isDash && (
        <Navbar page={page} setPage={setPage} openModal={setModal} />
      )}

      {page === 'landing'    && <LandingPage    setPage={setPage} openModal={setModal} />}
      {page === 'howitworks' && <HowItWorksPage setPage={setPage} openModal={setModal} />}
      {page === 'findwork'   && <FindWorkPage   setPage={setPage} openModal={setModal} showToast={showToast} />}
      {page === 'findtalent' && <FindTalentPage setPage={setPage} openModal={setModal} showToast={showToast} />}
      {page === 'contact'    && <ContactPage    setPage={setPage} showToast={showToast} />}

      {page === 'dash-admin'      && <AdminDash      onBack={() => setPage('landing')} onLogout={handleLogout} showToast={showToast} />}
      {page === 'dash-client'     && <ClientDash     onBack={() => setPage('landing')} onLogout={handleLogout} showToast={showToast} />}
      {page === 'dash-freelancer' && <FreelancerDash onBack={() => setPage('landing')} onLogout={handleLogout} showToast={showToast} />}

      <AuthModal type={modal} onClose={() => setModal(null)} onSuccess={handleLoginSuccess} />
      <Toast msg={toast.msg} show={toast.show} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
