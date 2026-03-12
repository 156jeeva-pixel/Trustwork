import React, { useState } from 'react';
import { C, btn, Card } from '../components/UI';

export function HowItWorksPage({ setPage, openModal }) {
  const steps = [
    { icon:'👤', title:'Create Your Account', desc:'Register as a client or freelancer. Freelancers are approved by admin for quality control.', role:'both' },
    { icon:'💼', title:'Client Posts a Job', desc:'Describe your project, set budget in ETH and a deadline. Proposals come in from verified freelancers.', role:'client' },
    { icon:'📋', title:'Review Proposals', desc:'Browse proposals, check ratings, read cover letters, and pick the best freelancer for your project.', role:'client' },
    { icon:'🔒', title:'Fund Escrow', desc:'Once you hire, ETH is locked in our smart contract. The freelancer can verify it on the blockchain.', role:'client' },
    { icon:'🚀', title:'Work Begins', desc:'The freelancer works confidently knowing payment is secured. They submit work when done.', role:'freelancer' },
    { icon:'👀', title:'Client Reviews', desc:'You review the submitted work. If it meets requirements, approve it to release payment.', role:'client' },
    { icon:'💰', title:'Instant Payment', desc:'ETH is instantly released to the freelancer the moment you approve. No delays, no intermediaries.', role:'freelancer' },
    { icon:'⭐', title:'Rate Each Other', desc:'Leave blockchain-backed reviews. Ratings cannot be faked or deleted — they are permanent on-chain.', role:'both' },
  ];
  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'60px 24px' }} className="fade-in">
      <div style={{ textAlign:'center', marginBottom:60 }}>
        <h1 style={{ fontSize:48, fontWeight:900, marginBottom:16 }}>How TrustWork Works</h1>
        <p style={{ fontSize:18, color: C.ink2 }}>Blockchain escrow that protects both sides.</p>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:24, marginBottom:60 }}>
        {steps.map((s, i) => (
          <Card key={i} style={{ position:'relative' }}>
            <div style={{ position:'absolute', top:16, right:16, fontSize:11, fontWeight:700, color: s.role==='client' ? C.accent2 : s.role==='freelancer' ? C.green : C.gold, background: s.role==='client' ? `${C.accent2}22` : s.role==='freelancer' ? `${C.green}22` : `${C.gold}22`, padding:'2px 8px', borderRadius:4 }}>{s.role==='both' ? 'Both' : s.role==='client' ? 'Client' : 'Freelancer'}</div>
            <div style={{ fontSize:32, marginBottom:12 }}>{s.icon}</div>
            <div style={{ fontWeight:700, marginBottom:8 }}>Step {i+1}: {s.title}</div>
            <div style={{ fontSize:13, color: C.ink3, lineHeight:1.7 }}>{s.desc}</div>
          </Card>
        ))}
      </div>
      <div style={{ textAlign:'center' }}>
        <button onClick={() => openModal('register')} style={{ ...btn.primary, padding:'14px 40px', fontSize:16 }}>Get Started →</button>
      </div>
    </div>
  );
}

export function ContactPage({ showToast }) {
  const [form, setForm] = useState({ name:'', email:'', subject:'', message:'' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return showToast('❌ Please fill all required fields.');
    showToast('✅ Message sent! We will reply within 24 hours.');
    setForm({ name:'', email:'', subject:'', message:'' });
  };

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'60px 24px' }} className="fade-in">
      <h1 style={{ fontSize:48, fontWeight:900, marginBottom:8 }}>Contact Us</h1>
      <p style={{ color: C.ink3, marginBottom:40 }}>Have questions? We are here to help.</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:40, flexWrap:'wrap' }}>
        <div>
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div><label style={{ fontSize:12, fontWeight:600, color: C.ink3, textTransform:'uppercase', letterSpacing:'0.05em' }}>Name *</label><br/><br/>
              <input value={form.name} onChange={e => set('name',e.target.value)} placeholder="Your Name" style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none' }} />
            </div>
            <div><label style={{ fontSize:12, fontWeight:600, color: C.ink3, textTransform:'uppercase', letterSpacing:'0.05em' }}>Email *</label><br/><br/>
              <input type="email" value={form.email} onChange={e => set('email',e.target.value)} placeholder="you@example.com" style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none' }} />
            </div>
            <div><label style={{ fontSize:12, fontWeight:600, color: C.ink3, textTransform:'uppercase', letterSpacing:'0.05em' }}>Subject</label><br/><br/>
              <input value={form.subject} onChange={e => set('subject',e.target.value)} placeholder="How can we help?" style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none' }} />
            </div>
            <div><label style={{ fontSize:12, fontWeight:600, color: C.ink3, textTransform:'uppercase', letterSpacing:'0.05em' }}>Message *</label><br/><br/>
              <textarea value={form.message} onChange={e => set('message',e.target.value)} rows={5} placeholder="Your message..." style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none', resize:'vertical' }} />
            </div>
            <button type="submit" style={{ ...btn.primary, justifyContent:'center', padding:14, fontSize:15 }}>Send Message →</button>
          </form>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {[['📧','Email','support@trustwork.io'],['💬','Telegram','@trustworksupport'],['🕐','Hours','Mon–Fri, 9am–6pm IST'],['⛓','Blockchain','Ethereum Sepolia Testnet']].map(([icon,label,val]) => (
            <Card key={label}>
              <div style={{ fontSize:24, marginBottom:8 }}>{icon}</div>
              <div style={{ fontSize:12, fontWeight:600, color: C.ink3, textTransform:'uppercase', marginBottom:4 }}>{label}</div>
              <div style={{ fontWeight:600 }}>{val}</div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
