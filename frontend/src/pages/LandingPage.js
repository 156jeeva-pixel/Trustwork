import React from 'react';
import { C, btn, Card, Badge } from '../components/UI';

const STATS = [
  { icon:'👨‍💻', value:'2,400+', label:'Verified Freelancers' },
  { icon:'💼', value:'8,900+', label:'Jobs Completed' },
  { icon:'⛓',  value:'₹0',    label:'Fraud on Blockchain' },
  { icon:'⚡', value:'< 5 min',label:'Average Payment Time' },
];

const HOW = [
  { n:'01', icon:'📝', title:'Client Posts Job',     desc:'Describe your project, set a budget in ETH, and choose a deadline. It takes 2 minutes.' },
  { n:'02', icon:'🔒', title:'ETH Locked in Escrow', desc:'Once you hire, ETH is locked in our smart contract. The freelancer knows payment is guaranteed.' },
  { n:'03', icon:'🚀', title:'Freelancer Works',     desc:'Work begins with confidence. The freelancer can see the locked funds at any time on the blockchain.' },
  { n:'04', icon:'✅', title:'Approve & Pay Instantly',desc:'You approve the work, and ETH is automatically released to the freelancer. No delays, no banks.' },
];

export default function LandingPage({ setPage, openModal }) {
  return (
    <div className="fade-in">
      {/* Hero */}
      <section style={{ minHeight:'90vh', display:'flex', alignItems:'center', justifyContent:'center', textAlign:'center', padding:'80px 24px', background:`radial-gradient(ellipse at 50% 0%, ${C.accent2}22 0%, transparent 60%)` }}>
        <div style={{ maxWidth:760 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:`${C.accent}18`, border:`1px solid ${C.accent}33`, borderRadius:100, padding:'6px 16px', marginBottom:28 }}>
            <span style={{ color: C.accent, fontSize:12, fontWeight:700 }}>⛓ POWERED BY ETHEREUM BLOCKCHAIN</span>
          </div>
          <h1 style={{ fontSize:'clamp(40px,7vw,80px)', fontWeight:900, lineHeight:1.05, marginBottom:24 }}>
            Freelancing That <br />
            <span style={{ background:`linear-gradient(135deg, ${C.accent}, ${C.accent2})`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Cannot Be Cheated</span>
          </h1>
          <p style={{ fontSize:'clamp(16px,2.5vw,20px)', color: C.ink2, lineHeight:1.7, maxWidth:560, margin:'0 auto 40px' }}>
            TrustWork uses blockchain smart contracts to hold payment in escrow — freelancers get paid, clients get results. Zero fraud, zero middlemen.
          </p>
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={() => openModal('register')} style={{ ...btn.primary, padding:'14px 32px', fontSize:16 }}>Start Free →</button>
            <button onClick={() => setPage('howitworks')} style={{ ...btn.secondary, padding:'14px 32px', fontSize:16 }}>How It Works</button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding:'60px 24px', maxWidth:900, margin:'0 auto' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:20 }}>
          {STATS.map(s => (
            <Card key={s.label} style={{ textAlign:'center', padding:28 }}>
              <div style={{ fontSize:32, marginBottom:8 }}>{s.icon}</div>
              <div style={{ fontSize:28, fontWeight:800, color: C.accent }}>{s.value}</div>
              <div style={{ fontSize:13, color: C.ink3 }}>{s.label}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding:'60px 24px', maxWidth:900, margin:'0 auto' }}>
        <h2 style={{ fontSize:36, fontWeight:800, textAlign:'center', marginBottom:8 }}>How TrustWork Works</h2>
        <p style={{ textAlign:'center', color: C.ink3, marginBottom:48 }}>4 simple steps. All secured by smart contracts.</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:24 }}>
          {HOW.map(h => (
            <Card key={h.n} style={{ position:'relative', overflow:'hidden' }}>
              <div style={{ fontSize:48, fontWeight:900, color:`${C.accent}18`, position:'absolute', top:12, right:16, fontFamily:'Syne,sans-serif', lineHeight:1 }}>{h.n}</div>
              <div style={{ fontSize:28, marginBottom:12 }}>{h.icon}</div>
              <div style={{ fontSize:15, fontWeight:700, marginBottom:8 }}>{h.title}</div>
              <div style={{ fontSize:13, color: C.ink3, lineHeight:1.6 }}>{h.desc}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:'80px 24px', textAlign:'center', background:`linear-gradient(135deg, ${C.accent2}18, ${C.accent}12)`, margin:'40px 0 0' }}>
        <h2 style={{ fontSize:40, fontWeight:800, marginBottom:16 }}>Ready to Work with Confidence?</h2>
        <p style={{ color: C.ink2, marginBottom:32, fontSize:17 }}>Join thousands of freelancers and clients using blockchain escrow.</p>
        <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
          <button onClick={() => openModal('register')} style={{ ...btn.primary, padding:'14px 32px', fontSize:16 }}>Get Started Free →</button>
          <button onClick={() => setPage('findwork')}   style={{ ...btn.secondary, padding:'14px 32px', fontSize:16 }}>Browse Jobs</button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ textAlign:'center', padding:'32px 24px', color: C.ink3, fontSize:13, borderTop:`1px solid ${C.border}` }}>
        <span style={{ color: C.accent, fontWeight:800, fontFamily:'Syne,sans-serif' }}>⛓ TrustWork</span> &nbsp;·&nbsp; Blockchain-Powered Freelance Platform &nbsp;·&nbsp; Built on Ethereum Sepolia
      </footer>
    </div>
  );
}
