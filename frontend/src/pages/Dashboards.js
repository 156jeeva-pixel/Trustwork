import React, { useState } from 'react';
import { C, btn, Card, Badge, StatusBadge, KpiCard, Avatar, Stars, Spinner, Empty, Modal, Field, Input, Textarea, Select } from '../components/UI';
import { jobsAPI, contractsAPI, adminAPI } from '../services/api';
import { useApi, useMutation } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

// ─── Shared sidebar ──────────────────────────────────────────────
function Sidebar({ tabs, active, setActive, onBack, onLogout, user }) {
  return (
    <aside style={{ width:220, background: C.bg2, borderRight:`1px solid ${C.border}`, display:'flex', flexDirection:'column', minHeight:'100vh', flexShrink:0 }}>
      <div style={{ padding:'24px 20px', borderBottom:`1px solid ${C.border}` }}>
        <button onClick={onBack} style={{ background:'none', border:'none', color: C.accent, fontSize:18, fontWeight:900, cursor:'pointer', fontFamily:'Syne,sans-serif' }}>⛓ TrustWork</button>
        <div style={{ marginTop:16, display:'flex', alignItems:'center', gap:10 }}>
          <Avatar name={user?.name || '?'} size={36} />
          <div>
            <div style={{ fontSize:13, fontWeight:700 }}>{user?.name}</div>
            <div style={{ fontSize:11, color: C.accent, textTransform:'uppercase', fontWeight:600 }}>{user?.role}</div>
          </div>
        </div>
      </div>
      <nav style={{ padding:'12px 0', flex:1 }}>
        {tabs.map(([id, icon, label]) => (
          <button key={id} onClick={() => setActive(id)} style={{ width:'100%', background: active===id ? `${C.accent}18` : 'none', border:'none', borderLeft: active===id ? `3px solid ${C.accent}` : '3px solid transparent', color: active===id ? C.ink : C.ink3, textAlign:'left', padding:'12px 20px', fontSize:14, fontWeight: active===id ? 700 : 400, cursor:'pointer', display:'flex', alignItems:'center', gap:10 }}>
            {icon} {label}
          </button>
        ))}
      </nav>
      <div style={{ padding:16 }}>
        <button onClick={onBack}   style={{ ...btn.ghost, width:'100%', textAlign:'left', marginBottom:4 }}>🏠 Home</button>
        <button onClick={onLogout} style={{ ...btn.ghost, width:'100%', textAlign:'left', color: C.red }}>🚪 Log Out</button>
      </div>
    </aside>
  );
}

// ═══════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════
export function AdminDash({ onBack, onLogout, showToast }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('stats');

  const tabs = [['stats','📊','Overview'],['pending','⏳','Pending Approvals'],['disputes','⚠️','Disputes'],['users','👥','All Users'],['txs','⛓','Transactions']];

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar tabs={tabs} active={tab} setActive={setTab} onBack={onBack} onLogout={onLogout} user={user} />
      <main style={{ flex:1, padding:32, overflow:'auto' }}>
        {tab === 'stats'    && <AdminStats />}
        {tab === 'pending'  && <AdminPending showToast={showToast} />}
        {tab === 'disputes' && <AdminDisputes showToast={showToast} />}
        {tab === 'users'    && <AdminUsers />}
        {tab === 'txs'      && <AdminTxs />}
      </main>
    </div>
  );
}

function AdminStats() {
  const { data, loading, error } = useApi(() => adminAPI.getStats());
  if (loading) return <Spinner />;
  if (error)   return <div style={{ color: C.red }}>Error: {error}</div>;
  if (!data)   return null;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>Platform Overview</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16 }}>
        <KpiCard icon="👥" label="Total Users"         value={data.totalUsers}         color={C.accent2} />
        <KpiCard icon="👨‍💻" label="Freelancers"        value={data.totalFreelancers}   color={C.accent} />
        <KpiCard icon="💼" label="Clients"             value={data.totalClients}       color={C.green} />
        <KpiCard icon="⏳" label="Pending Approvals"   value={data.pendingApprovals}   color={C.gold} />
        <KpiCard icon="📋" label="Total Jobs"          value={data.totalJobs}          color={C.accent2} />
        <KpiCard icon="🔄" label="Active Contracts"    value={data.activeContracts}    color={C.gold} />
        <KpiCard icon="✅" label="Completed Contracts" value={data.completedContracts} color={C.green} />
        <KpiCard icon="⚠️" label="Open Disputes"       value={data.openDisputes}       color={C.red} />
        <KpiCard icon="🔒" label="ETH in Escrow"       value={`${(data.totalEscrow||0).toFixed(2)} ETH`} color={C.accent} />
        <KpiCard icon="💰" label="Platform Fees Earned" value={`${(data.totalFees||0).toFixed(4)} ETH`} color={C.green} />
      </div>
    </div>
  );
}

function AdminPending({ showToast }) {
  const { data, loading, refetch } = useApi(() => adminAPI.getPendingFreelancers());
  const { mutate: approve } = useMutation((id) => adminAPI.approveFreelancer(id), { onSuccess: () => { showToast('✅ Freelancer approved!'); refetch(); } });
  const { mutate: reject  } = useMutation((id) => adminAPI.rejectUser(id, 'reject'), { onSuccess: () => { showToast('❌ Rejected.'); refetch(); } });

  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>Pending Approvals ({data?.length || 0})</h2>
      {!data?.length && <Empty msg="No pending approvals" />}
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {data?.map(u => (
          <Card key={u._id} style={{ display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
            <Avatar name={u.name} size={44} />
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700 }}>{u.name}</div>
              <div style={{ fontSize:13, color: C.ink3 }}>{u.email}</div>
              <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginTop:6 }}>{u.skills?.map(s => <Badge key={s}>{s}</Badge>)}</div>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={() => approve(u._id)} style={{ ...btn.success }}>✅ Approve</button>
              <button onClick={() => reject(u._id)}  style={{ ...btn.danger  }}>❌ Reject</button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminDisputes({ showToast }) {
  const { data, loading, refetch } = useApi(() => adminAPI.getDisputes());
  const [resolving, setResolving] = useState(null);
  const [res, setRes] = useState({ resolution:'release_to_freelancer', adminNote:'' });
  const { mutate: resolve } = useMutation(
    () => adminAPI.resolveDispute(resolving._id, res.resolution, res.adminNote),
    { onSuccess: () => { showToast('⚖️ Dispute resolved!'); setResolving(null); refetch(); } }
  );
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>Open Disputes ({data?.length || 0})</h2>
      {!data?.length && <Empty msg="No open disputes 🎉" />}
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {data?.map(c => (
          <Card key={c._id}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
              <div>
                <div style={{ fontWeight:700 }}>{c.job?.title}</div>
                <div style={{ fontSize:13, color: C.ink3 }}>Client: {c.client?.name} · Freelancer: {c.freelancer?.name}</div>
                <div style={{ fontSize:13, color: C.red, marginTop:6 }}>Reason: {c.disputeReason}</div>
              </div>
              <div>
                <div style={{ fontSize:18, fontWeight:800, color: C.accent }}>{c.agreedAmount} ETH</div>
                <button onClick={() => setResolving(c)} style={{ ...btn.primary, padding:'8px 16px', marginTop:8 }}>Resolve</button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {resolving && (
        <Modal title="Resolve Dispute" onClose={() => setResolving(null)}>
          <div style={{ marginBottom:16, padding:12, background: C.bg3, borderRadius:8, fontSize:13, color: C.ink2 }}>
            Job: <strong>{resolving.job?.title}</strong> · Amount: <strong style={{ color: C.accent }}>{resolving.agreedAmount} ETH</strong>
          </div>
          <Field label="Resolution">
            <Select value={res.resolution} onChange={e => setRes(r => ({ ...r, resolution: e.target.value }))}>
              <option value="release_to_freelancer">✅ Release to Freelancer</option>
              <option value="refund_to_client">↩️ Refund to Client</option>
              <option value="split">⚖️ Split 50/50</option>
            </Select>
          </Field>
          <Field label="Admin Note">
            <Textarea placeholder="Explain your decision..." value={res.adminNote} onChange={e => setRes(r => ({ ...r, adminNote: e.target.value }))} />
          </Field>
          <button onClick={resolve} style={{ ...btn.primary, width:'100%', justifyContent:'center', padding:14 }}>⚖️ Resolve Dispute</button>
        </Modal>
      )}
    </div>
  );
}

function AdminUsers() {
  const [role, setRole] = useState('');
  const { data, loading } = useApi(() => adminAPI.getAllUsers({ role }), [role]);
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <h2 style={{ fontSize:28, fontWeight:800 }}>All Users</h2>
        <Select value={role} onChange={e => setRole(e.target.value)} style={{ width:160 }}>
          <option value="">All Roles</option>
          <option value="freelancer">Freelancers</option>
          <option value="client">Clients</option>
          <option value="admin">Admins</option>
        </Select>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {data?.map(u => (
          <Card key={u._id} style={{ display:'flex', alignItems:'center', gap:12, padding:16 }}>
            <Avatar name={u.name} size={36} />
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600 }}>{u.name}</div>
              <div style={{ fontSize:12, color: C.ink3 }}>{u.email}</div>
            </div>
            <Badge color={u.role==='admin' ? C.accent : u.role==='client' ? C.accent2 : C.green}>{u.role}</Badge>
            {u.isVerified ? <Badge color={C.green}>Verified</Badge> : <Badge color={C.gold}>Pending</Badge>}
            {u.isBanned   && <Badge color={C.red}>Banned</Badge>}
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminTxs() {
  const { data, loading } = useApi(() => adminAPI.getTransactions());
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>Recent Transactions</h2>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {data?.map(tx => (
          <Card key={tx._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8, padding:16 }}>
            <div>
              <div style={{ fontWeight:600, fontSize:14 }}>{tx.type.replace('_',' ').toUpperCase()}</div>
              <div style={{ fontSize:12, color: C.ink3 }}>{tx.fromUser?.name} → {tx.toUser?.name}</div>
              {tx.txHash && <div style={{ fontSize:11, color: C.accent2, fontFamily:'monospace' }}>{tx.txHash.slice(0,20)}...</div>}
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontWeight:800, color: C.accent }}>{tx.amount} ETH</div>
              <div style={{ fontSize:12, color: C.ink3 }}>{new Date(tx.createdAt).toLocaleDateString()}</div>
            </div>
          </Card>
        ))}
        {!data?.length && <Empty msg="No transactions yet" />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// CLIENT DASHBOARD
// ═══════════════════════════════════════════
export function ClientDash({ onBack, onLogout, showToast }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const tabs = [['overview','📊','Overview'],['post','➕','Post Job'],['jobs','💼','My Jobs'],['contracts','📋','Contracts']];
  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar tabs={tabs} active={tab} setActive={setTab} onBack={onBack} onLogout={onLogout} user={user} />
      <main style={{ flex:1, padding:32, overflow:'auto' }}>
        {tab === 'overview'  && <ClientOverview user={user} setTab={setTab} />}
        {tab === 'post'      && <PostJob showToast={showToast} setTab={setTab} />}
        {tab === 'jobs'      && <ClientJobs showToast={showToast} />}
        {tab === 'contracts' && <ClientContracts showToast={showToast} />}
      </main>
    </div>
  );
}

function ClientOverview({ user, setTab }) {
  const { data: jobs,      loading: l1 } = useApi(() => jobsAPI.getMy());
  const { data: contracts, loading: l2 } = useApi(() => contractsAPI.getMy());
  const activeContracts   = contracts?.filter(c => c.status === 'active')?.length || 0;
  const completedContracts= contracts?.filter(c => c.status === 'completed')?.length || 0;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:8 }}>Welcome, {user?.name}! 👋</h2>
      <p style={{ color: C.ink3, marginBottom:24 }}>Manage your jobs and contracts.</p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16, marginBottom:32 }}>
        <KpiCard icon="💼" label="Total Jobs Posted"    value={jobs?.length || 0}   color={C.accent} />
        <KpiCard icon="🔄" label="Active Contracts"     value={activeContracts}      color={C.gold} />
        <KpiCard icon="✅" label="Completed Projects"   value={completedContracts}   color={C.green} />
        <KpiCard icon="💸" label="Total Spent"          value={`${user?.totalSpent||0} ETH`} color={C.accent2} />
      </div>
      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        <button onClick={() => setTab('post')}      style={{ ...btn.primary  }}>➕ Post New Job</button>
        <button onClick={() => setTab('contracts')} style={{ ...btn.secondary }}>📋 My Contracts</button>
      </div>
    </div>
  );
}

function PostJob({ showToast, setTab }) {
  const [form, setForm] = useState({ title:'', description:'', budget:'', deadline:'', skills:'', experienceLevel:'intermediate' });
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));
  const { mutate: createJob, loading } = useMutation(
    (data) => jobsAPI.create(data),
    { onSuccess: () => { showToast('🚀 Job posted!'); setTab('jobs'); setForm({ title:'', description:'', budget:'', deadline:'', skills:'', experienceLevel:'intermediate' }); },
      onError: m => showToast(`❌ ${m}`) }
  );
  const submit = () => {
    if (!form.title || !form.description || !form.budget || !form.deadline) return showToast('❌ Please fill all required fields.');
    createJob({ ...form, budget: parseFloat(form.budget), skills: form.skills.split(',').map(s=>s.trim()).filter(Boolean) });
  };
  return (
    <div className="fade-in" style={{ maxWidth:600 }}>
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>Post a New Job</h2>
      <Card>
        <Field label="Job Title *"><Input placeholder="e.g. Build a DeFi Dashboard" value={form.title} onChange={e => set('title',e.target.value)} /></Field>
        <Field label="Description *"><Textarea placeholder="Describe the project, requirements, deliverables..." value={form.description} onChange={e => set('description',e.target.value)} style={{ minHeight:140 }} /></Field>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <Field label="Budget (ETH) *"><Input type="number" step="0.01" placeholder="e.g. 2.5" value={form.budget} onChange={e => set('budget',e.target.value)} /></Field>
          <Field label="Deadline *"><Input type="date" value={form.deadline} onChange={e => set('deadline',e.target.value)} /></Field>
        </div>
        <Field label="Required Skills (comma separated)"><Input placeholder="React, Node.js, Solidity" value={form.skills} onChange={e => set('skills',e.target.value)} /></Field>
        <Field label="Experience Level">
          <Select value={form.experienceLevel} onChange={e => set('experienceLevel',e.target.value)}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </Select>
        </Field>
        <button onClick={submit} disabled={loading} style={{ ...btn.primary, width:'100%', justifyContent:'center', padding:14, fontSize:15, opacity: loading ? 0.7 : 1 }}>
          {loading ? '⏳ Posting...' : '🚀 Post Job'}
        </button>
      </Card>
    </div>
  );
}

function ClientJobs({ showToast }) {
  const { data: jobs, loading, refetch } = useApi(() => jobsAPI.getMy());
  const [selected, setSelected] = useState(null);
  const { mutate: accept } = useMutation(
    ({ jobId, pid }) => jobsAPI.acceptProposal(jobId, pid),
    { onSuccess: () => { showToast('✅ Proposal accepted! Contract started.'); refetch(); setSelected(null); }, onError: m => showToast(`❌ ${m}`) }
  );
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>My Jobs ({jobs?.length || 0})</h2>
      {!jobs?.length && <Empty msg="No jobs posted yet. Post your first job!" />}
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {jobs?.map(job => (
          <Card key={job._id}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
              <div>
                <h3 style={{ fontWeight:700, marginBottom:4 }}>{job.title}</h3>
                <div style={{ fontSize:13, color: C.ink3 }}>Budget: {job.budget} ETH · {job.proposals?.length || 0} proposals · Deadline: {new Date(job.deadline).toLocaleDateString()}</div>
              </div>
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <StatusBadge status={job.status} />
                {job.status === 'open' && job.proposals?.length > 0 && (
                  <button onClick={() => setSelected(job)} style={{ ...btn.primary, padding:'7px 14px', fontSize:13 }}>View Proposals</button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      {selected && (
        <Modal title={`Proposals for: ${selected.title}`} onClose={() => setSelected(null)} width={600}>
          {selected.proposals?.length === 0 && <Empty msg="No proposals yet" />}
          {selected.proposals?.map(p => (
            <Card key={p._id} style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
                <div style={{ fontWeight:700 }}>{p.freelancer?.name || 'Freelancer'}</div>
                <div style={{ fontWeight:800, color: C.accent }}>{p.bidAmount} ETH</div>
              </div>
              <p style={{ fontSize:13, color: C.ink2, margin:'8px 0', lineHeight:1.6 }}>{p.coverLetter}</p>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                <span style={{ fontSize:12, color: C.ink3 }}>⏰ {p.deliveryDays} days delivery</span>
                {p.status === 'pending' ? (
                  <button onClick={() => accept({ jobId: selected._id, pid: p._id })} style={{ ...btn.success, padding:'7px 14px' }}>Hire This Freelancer</button>
                ) : (
                  <Badge color={p.status === 'accepted' ? C.green : C.red}>{p.status}</Badge>
                )}
              </div>
            </Card>
          ))}
        </Modal>
      )}
    </div>
  );
}

function ClientContracts({ showToast }) {
  const { data: contracts, loading, refetch } = useApi(() => contractsAPI.getMy());
  const [approving, setApproving] = useState(null);
  const [rating, setRating]   = useState({ rating:5, review:'' });
  const { mutate: approve } = useMutation(
    (data) => contractsAPI.approveRelease(approving._id, data),
    { onSuccess: () => { showToast('💰 Payment released!'); setApproving(null); refetch(); }, onError: m => showToast(`❌ ${m}`) }
  );
  const { mutate: dispute } = useMutation(
    ({ id, reason }) => contractsAPI.openDispute(id, reason),
    { onSuccess: () => { showToast('⚠️ Dispute opened. Admin will review.'); refetch(); }, onError: m => showToast(`❌ ${m}`) }
  );
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>My Contracts ({contracts?.length || 0})</h2>
      {!contracts?.length && <Empty msg="No contracts yet." />}
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {contracts?.map(c => (
          <Card key={c._id}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
              <div>
                <h3 style={{ fontWeight:700, marginBottom:4 }}>{c.job?.title || 'Contract'}</h3>
                <div style={{ fontSize:13, color: C.ink3 }}>Freelancer: {c.freelancer?.name} · Amount: <strong style={{ color: C.accent }}>{c.agreedAmount} ETH</strong></div>
                <div style={{ fontSize:12, color: C.ink3 }}>Deadline: {new Date(c.deadline).toLocaleDateString()}</div>
              </div>
              <StatusBadge status={c.status} />
            </div>
            {c.status === 'submitted' && (
              <div style={{ marginTop:12, display:'flex', gap:8 }}>
                <button onClick={() => setApproving(c)} style={{ ...btn.success }}>✅ Approve & Release Payment</button>
                <button onClick={() => { const r = window.prompt('Reason for dispute:'); if(r) dispute({ id: c._id, reason: r }); }} style={{ ...btn.danger }}>⚠️ Dispute</button>
              </div>
            )}
          </Card>
        ))}
      </div>
      {approving && (
        <Modal title="Approve & Release Payment" onClose={() => setApproving(null)}>
          <div style={{ padding:12, background: C.bg3, borderRadius:8, marginBottom:16, fontSize:13 }}>
            Releasing <strong style={{ color: C.accent }}>{approving.freelancerPayout} ETH</strong> to {approving.freelancer?.name}
          </div>
          <Field label="Rate the Freelancer">
            <div style={{ display:'flex', gap:8 }}>
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setRating(r => ({ ...r, rating: n }))} style={{ background: n <= rating.rating ? C.gold : C.bg3, border:`1px solid ${C.border}`, borderRadius:6, width:36, height:36, fontSize:18, cursor:'pointer' }}>★</button>
              ))}
            </div>
          </Field>
          <Field label="Review (optional)"><Textarea placeholder="How was the experience?" value={rating.review} onChange={e => setRating(r => ({ ...r, review: e.target.value }))} /></Field>
          <button onClick={() => approve({ rating: rating.rating, review: rating.review, txHash: 'simulated_tx_' + Date.now() })} style={{ ...btn.success, width:'100%', justifyContent:'center', padding:14, fontSize:15 }}>
            💰 Release Payment
          </button>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// FREELANCER DASHBOARD
// ═══════════════════════════════════════════
export function FreelancerDash({ onBack, onLogout, showToast }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const tabs = [['overview','📊','Overview'],['browse','🔍','Browse Jobs'],['contracts','📋','My Contracts']];
  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar tabs={tabs} active={tab} setActive={setTab} onBack={onBack} onLogout={onLogout} user={user} />
      <main style={{ flex:1, padding:32, overflow:'auto' }}>
        {tab === 'overview'  && <FreelancerOverview user={user} setTab={setTab} />}
        {tab === 'browse'    && <FreelancerBrowse showToast={showToast} />}
        {tab === 'contracts' && <FreelancerContracts showToast={showToast} />}
      </main>
    </div>
  );
}

function FreelancerOverview({ user, setTab }) {
  const { data: contracts } = useApi(() => contractsAPI.getMy());
  const active    = contracts?.filter(c => c.status === 'active')?.length || 0;
  const completed = contracts?.filter(c => c.status === 'completed')?.length || 0;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:8 }}>Welcome, {user?.name}! 👋</h2>
      {!user?.isVerified && (
        <div style={{ background:`${C.gold}18`, border:`1px solid ${C.gold}44`, borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:14, color: C.gold }}>
          ⏳ Your account is pending admin approval. You will be notified once approved.
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16, marginBottom:32 }}>
        <KpiCard icon="⭐" label="Rating"          value={`${user?.rating?.average || 0} / 5`} color={C.gold} />
        <KpiCard icon="✅" label="Jobs Completed"  value={user?.totalJobsCompleted || 0}        color={C.green} />
        <KpiCard icon="🔄" label="Active Contracts" value={active}                              color={C.gold} />
        <KpiCard icon="💰" label="Total Earned"    value={`${user?.totalEarned || 0} ETH`}      color={C.accent} />
      </div>
      <button onClick={() => setTab('browse')} style={{ ...btn.primary, padding:'12px 28px', fontSize:15 }}>🔍 Browse Jobs</button>
    </div>
  );
}

function FreelancerBrowse({ showToast }) {
  const { user } = useAuth();
  const { data: jobs, loading, refetch } = useApi(() => jobsAPI.getAll({ status: 'open' }));
  const [applying, setApplying] = useState(null);
  const [proposal, setProposal] = useState({ coverLetter:'', bidAmount:'', deliveryDays:'' });
  const { mutate: submit, loading: submitting } = useMutation(
    (data) => jobsAPI.submitProposal(applying._id, data),
    { onSuccess: () => { showToast('📨 Proposal submitted!'); setApplying(null); setProposal({ coverLetter:'', bidAmount:'', deliveryDays:'' }); refetch(); }, onError: m => showToast(`❌ ${m}`) }
  );
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>Browse Open Jobs</h2>
      {!user?.isVerified && <div style={{ background:`${C.gold}18`, border:`1px solid ${C.gold}44`, borderRadius:10, padding:'12px 16px', marginBottom:16, fontSize:13, color: C.gold }}>⏳ Your account needs admin approval before you can submit proposals.</div>}
      {!jobs?.length && <Empty msg="No open jobs right now." />}
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {jobs?.map(job => (
          <Card key={job._id}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
              <div>
                <h3 style={{ fontWeight:700, marginBottom:4 }}>{job.title}</h3>
                <div style={{ fontSize:13, color: C.ink3 }}>by {job.client?.name}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:18, fontWeight:800, color: C.accent }}>{job.budget} ETH</div>
                <div style={{ fontSize:12, color: C.ink3 }}>Due: {new Date(job.deadline).toLocaleDateString()}</div>
              </div>
            </div>
            <p style={{ fontSize:13, color: C.ink2, margin:'8px 0', lineHeight:1.6 }}>{job.description.slice(0,150)}...</p>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
              <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>{job.skills?.map(s => <Badge key={s}>{s}</Badge>)}</div>
              {user?.isVerified && <button onClick={() => setApplying(job)} style={{ ...btn.primary, padding:'7px 16px', fontSize:13 }}>Apply</button>}
            </div>
          </Card>
        ))}
      </div>
      {applying && (
        <Modal title={`Apply: ${applying.title}`} onClose={() => setApplying(null)}>
          <Field label="Cover Letter"><Textarea placeholder="Why are you the best fit?" value={proposal.coverLetter} onChange={e => setProposal(p => ({ ...p, coverLetter: e.target.value }))} style={{ minHeight:100 }} /></Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Field label="Your Bid (ETH)"><Input type="number" step="0.01" placeholder="0.5" value={proposal.bidAmount} onChange={e => setProposal(p => ({ ...p, bidAmount: e.target.value }))} /></Field>
            <Field label="Delivery (days)"><Input type="number" placeholder="14" value={proposal.deliveryDays} onChange={e => setProposal(p => ({ ...p, deliveryDays: e.target.value }))} /></Field>
          </div>
          <button onClick={() => submit({ coverLetter: proposal.coverLetter, bidAmount: parseFloat(proposal.bidAmount), deliveryDays: parseInt(proposal.deliveryDays) })} disabled={submitting} style={{ ...btn.primary, width:'100%', justifyContent:'center', padding:14, opacity: submitting ? 0.7 : 1 }}>
            {submitting ? '⏳ Submitting...' : '📨 Submit Proposal'}
          </button>
        </Modal>
      )}
    </div>
  );
}

function FreelancerContracts({ showToast }) {
  const { data: contracts, loading, refetch } = useApi(() => contractsAPI.getMy());
  const { mutate: submitWork } = useMutation(
    ({ id, note }) => jobsAPI.submitWork(id, note),
    { onSuccess: () => { showToast('📤 Work submitted! Waiting for client approval.'); refetch(); }, onError: m => showToast(`❌ ${m}`) }
  );
  if (loading) return <Spinner />;
  return (
    <div className="fade-in">
      <h2 style={{ fontSize:28, fontWeight:800, marginBottom:24 }}>My Contracts ({contracts?.length || 0})</h2>
      {!contracts?.length && <Empty msg="No contracts yet. Browse jobs and apply!" />}
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {contracts?.map(c => (
          <Card key={c._id}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
              <div>
                <h3 style={{ fontWeight:700, marginBottom:4 }}>{c.job?.title || 'Contract'}</h3>
                <div style={{ fontSize:13, color: C.ink3 }}>Client: {c.client?.name} · Payout: <strong style={{ color: C.accent }}>{c.freelancerPayout} ETH</strong></div>
                <div style={{ fontSize:12, color: C.ink3 }}>Deadline: {new Date(c.deadline).toLocaleDateString()}</div>
              </div>
              <StatusBadge status={c.status} />
            </div>
            {c.status === 'active' && (
              <div style={{ marginTop:12 }}>
                <button onClick={() => {
                  const note = window.prompt('Submission note (describe what you completed):');
                  if (note !== null) submitWork({ id: c.job?._id || c._id, note });
                }} style={{ ...btn.primary, fontSize:13 }}>📤 Submit Work</button>
              </div>
            )}
            {c.status === 'completed' && c.rating && (
              <div style={{ marginTop:8, fontSize:13, color: C.gold }}>{'★'.repeat(c.rating)} You received a {c.rating}-star rating!</div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
