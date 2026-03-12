import React, { useState } from 'react';
import { Modal, Field, Input, btn, C } from './UI';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ type, onClose, onSuccess }) {
  const { login, register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [role,    setRole]    = useState('freelancer');
  const [form,    setForm]    = useState({ name:'', email:'', password:'' });

  if (!type) return null;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async () => {
    if (!form.email || !form.password) return setError('Please fill all fields.');
    setLoading(true); setError('');
    try {
      const user = await login(form.email, form.password);
      onSuccess(user.role);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) return setError('Please fill all fields.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true); setError('');
    try {
      const user = await register(form.name, form.email, form.password, role);
      onSuccess(user.role);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <Modal title={type === 'login' ? 'Welcome Back' : 'Join TrustWork'} onClose={onClose}>
      {error && <div style={{ background:'rgba(239,68,68,0.1)', border:`1px solid rgba(239,68,68,0.3)`, borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color: C.red }}>⚠️ {error}</div>}

      {type === 'register' && (
        <>
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:12, fontWeight:600, color: C.ink3, marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>I want to</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {[['freelancer','👨‍💻','Freelance','Find work & get paid'],['client','💼','Hire','Post jobs & hire']].map(([r,icon,lbl,sub]) => (
                <div key={r} onClick={() => setRole(r)} style={{ padding:14, border:`2px solid ${role===r ? C.accent : C.border}`, borderRadius:10, cursor:'pointer', textAlign:'center', background: role===r ? `${C.accent}12` : C.bg3, transition:'.2s' }}>
                  <div style={{ fontSize:22, marginBottom:4 }}>{icon}</div>
                  <div style={{ fontSize:13, fontWeight:700 }}>{lbl}</div>
                  <div style={{ fontSize:11, color: C.ink3 }}>{sub}</div>
                </div>
              ))}
            </div>
          </div>
          <Field label="Full Name"><Input placeholder="Your Name" value={form.name} onChange={e => set('name', e.target.value)} /></Field>
        </>
      )}

      <Field label="Email Address"><Input type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} /></Field>
      <Field label="Password"><Input type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} onKeyDown={e => e.key === 'Enter' && (type==='login' ? handleLogin() : handleRegister())} /></Field>

      {type === 'register' && role === 'freelancer' && (
        <div style={{ background:`${C.gold}14`, border:`1px solid ${C.gold}33`, borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:12, color: C.gold }}>
          ⏳ Freelancer accounts need admin approval before you can start.
        </div>
      )}

      <button onClick={type==='login' ? handleLogin : handleRegister} disabled={loading}
        style={{ ...btn.primary, width:'100%', justifyContent:'center', padding:14, fontSize:15, opacity: loading ? 0.7 : 1 }}>
        {loading ? '⏳ Please wait...' : type==='login' ? 'Sign In →' : 'Create Account →'}
      </button>

      <div style={{ textAlign:'center', marginTop:16, fontSize:13, color: C.ink3 }}>
        {type==='login' ? "Don't have an account? " : "Already have an account? "}
        <button onClick={() => { setError(''); setForm({name:'',email:'',password:''}); onClose(); setTimeout(() => document.querySelector('[data-modal-trigger="'+(type==='login'?'register':'login')+'"]')?.click(), 100); }} style={{ background:'none', border:'none', color: C.accent, fontWeight:600, cursor:'pointer', fontSize:13 }}>
          {type==='login' ? 'Register' : 'Log in'}
        </button>
      </div>
    </Modal>
  );
}
