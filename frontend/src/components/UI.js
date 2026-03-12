import React from 'react';

// ── Style constants ───────────────────────────────────────────────
export const C = {
  bg: '#0D0D1A', bg2: '#12122A', bg3: '#1A1A35', surface: '#1E1E3A',
  border: 'rgba(255,255,255,0.08)', accent: '#F97316', accent2: '#6366F1',
  green: '#22C55E', red: '#EF4444', gold: '#F59E0B',
  ink: '#F1F0FF', ink2: '#C4C3D8', ink3: '#7B7A9A',
};

export const btn = {
  primary:   { display:'flex', alignItems:'center', gap:8, padding:'10px 20px', background: C.accent, color:'#fff', border:'none', borderRadius:8, fontWeight:700, fontSize:14, cursor:'pointer' },
  secondary: { display:'flex', alignItems:'center', gap:8, padding:'10px 20px', background:'transparent', color: C.ink, border:`1px solid ${C.border}`, borderRadius:8, fontWeight:600, fontSize:14, cursor:'pointer' },
  ghost:     { background:'none', border:'none', color: C.ink3, fontSize:14, cursor:'pointer', padding:'6px 12px' },
  danger:    { display:'flex', alignItems:'center', gap:8, padding:'8px 16px', background: C.red, color:'#fff', border:'none', borderRadius:8, fontWeight:700, fontSize:13, cursor:'pointer' },
  success:   { display:'flex', alignItems:'center', gap:8, padding:'8px 16px', background: C.green, color:'#fff', border:'none', borderRadius:8, fontWeight:700, fontSize:13, cursor:'pointer' },
};

// ── Components ────────────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return <div style={{ background: C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:24, ...style }}>{children}</div>;
}

export function Badge({ children, color = C.accent2, bg }) {
  return <span style={{ background: bg || `${color}22`, color, border:`1px solid ${color}44`, borderRadius:20, padding:'3px 10px', fontSize:12, fontWeight:600, display:'inline-block' }}>{children}</span>;
}

export function Stars({ rating = 0 }) {
  return <span style={{ color: C.gold, fontSize:14 }}>{'★'.repeat(Math.floor(rating))}{'☆'.repeat(5-Math.floor(rating))} <span style={{ color: C.ink3, fontSize:12 }}>{rating.toFixed(1)}</span></span>;
}

export function Avatar({ name = '', size = 40 }) {
  const colors = ['#6366F1','#F97316','#22C55E','#F59E0B','#EF4444','#8B5CF6'];
  const bg = colors[name.charCodeAt(0) % colors.length];
  return <div style={{ width: size, height: size, borderRadius:'50%', background: bg, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize: size*0.38, color:'#fff', flexShrink:0 }}>{name[0]?.toUpperCase()}</div>;
}

export function Input({ style={}, ...props }) {
  return <input style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none', ...style }} {...props} />;
}

export function Textarea({ style={}, ...props }) {
  return <textarea style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none', resize:'vertical', minHeight:80, ...style }} {...props} />;
}

export function Select({ children, style={}, ...props }) {
  return <select style={{ width:'100%', padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14, outline:'none', ...style }} {...props}>{children}</select>;
}

export function Label({ children }) {
  return <div style={{ fontSize:12, fontWeight:600, color: C.ink3, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.05em' }}>{children}</div>;
}

export function Field({ label, children }) {
  return <div style={{ marginBottom:16 }}><Label>{label}</Label>{children}</div>;
}

export function Spinner() {
  return <div style={{ display:'flex', justifyContent:'center', padding:40 }}>
    <div className="spin" style={{ width:36, height:36, border:`3px solid ${C.border}`, borderTop:`3px solid ${C.accent}`, borderRadius:'50%' }} />
  </div>;
}

export function Empty({ msg = 'Nothing here yet' }) {
  return <div style={{ textAlign:'center', padding:60, color: C.ink3 }}>{msg}</div>;
}

export function Toast({ msg, show }) {
  if (!show) return null;
  return <div style={{ position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)', background: C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:'12px 24px', color: C.ink, fontSize:15, fontWeight:600, zIndex:9999, boxShadow:'0 8px 32px rgba(0,0,0,0.5)', whiteSpace:'nowrap' }}>{msg}</div>;
}

export function Modal({ title, onClose, children, width = 480 }) {
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', backdropFilter:'blur(6px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.surface, border:`1px solid ${C.border}`, borderRadius:20, padding:32, width:'100%', maxWidth: width, maxHeight:'90vh', overflowY:'auto', position:'relative' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
          <h3 style={{ fontSize:20, fontWeight:800 }}>{title}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', color: C.ink3, fontSize:22, cursor:'pointer' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    open:        [C.green,  '🟢 Open'],
    in_progress: [C.gold,   '🔄 In Progress'],
    submitted:   [C.accent2,'📤 Submitted'],
    completed:   [C.green,  '✅ Completed'],
    disputed:    [C.red,    '⚠️ Disputed'],
    cancelled:   [C.ink3,   '❌ Cancelled'],
    active:      [C.gold,   '🔄 Active'],
    refunded:    [C.ink3,   '↩️ Refunded'],
  };
  const [color, label] = map[status] || [C.ink3, status];
  return <Badge color={color}>{label}</Badge>;
}

export function KpiCard({ icon, label, value, sub, color = C.accent }) {
  return (
    <Card style={{ display:'flex', alignItems:'center', gap:16 }}>
      <div style={{ width:48, height:48, borderRadius:12, background:`${color}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{icon}</div>
      <div>
        <div style={{ fontSize:24, fontWeight:800, color }}>{value}</div>
        <div style={{ fontSize:13, fontWeight:600, color: C.ink2 }}>{label}</div>
        {sub && <div style={{ fontSize:12, color: C.ink3 }}>{sub}</div>}
      </div>
    </Card>
  );
}
