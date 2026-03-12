import React, { useState } from 'react';
import { C, btn, Card, Badge, StatusBadge, Spinner, Empty, Modal, Field, Input, Textarea, Stars } from '../components/UI';
import { jobsAPI } from '../services/api';
import { useApi, useMutation } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

export default function FindWorkPage({ setPage, openModal, showToast }) {
  const { user } = useAuth();
  const [filters, setFilters] = useState({});
  const [search,  setSearch]  = useState('');
  const [applying, setApplying] = useState(null); // job being applied to
  const [proposal, setProposal] = useState({ coverLetter:'', bidAmount:'', deliveryDays:'' });

  const { data: jobs, loading, error, refetch } = useApi(() => jobsAPI.getAll(filters), [JSON.stringify(filters)]);

  const { mutate: submitProposal, loading: submitting } = useMutation(
    (data) => jobsAPI.submitProposal(applying._id, data),
    {
      onSuccess: () => { showToast('📨 Proposal submitted!'); setApplying(null); setProposal({ coverLetter:'', bidAmount:'', deliveryDays:'' }); refetch(); },
      onError:   (m) => showToast(`❌ ${m}`),
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, search }));
  };

  return (
    <div style={{ maxWidth:960, margin:'0 auto', padding:'40px 24px' }} className="fade-in">
      <h1 style={{ fontSize:36, fontWeight:800, marginBottom:8 }}>Find Work</h1>
      <p style={{ color: C.ink3, marginBottom:32 }}>Browse blockchain-secured jobs. Get paid instantly when you deliver.</p>

      {/* Search & filters */}
      <form onSubmit={handleSearch} style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap' }}>
        <Input placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex:1, minWidth:200 }} />
        <select onChange={e => setFilters(f => ({ ...f, level: e.target.value }))} style={{ padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14 }}>
          <option value="">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="expert">Expert</option>
        </select>
        <select onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))} style={{ padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14 }}>
          <option value="">Newest First</option>
          <option value="budget_high">Budget: High → Low</option>
          <option value="budget_low">Budget: Low → High</option>
        </select>
        <button type="submit" style={{ ...btn.primary, padding:'10px 20px' }}>Search</button>
      </form>

      {loading && <Spinner />}
      {error   && <div style={{ color: C.red, textAlign:'center', padding:40 }}>Error: {error}</div>}
      {!loading && jobs?.length === 0 && <Empty msg="No jobs found. Try different filters." />}

      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {jobs?.map(job => (
          <Card key={job._id} style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:8 }}>
              <div>
                <h3 style={{ fontSize:18, fontWeight:700, marginBottom:4 }}>{job.title}</h3>
                <div style={{ fontSize:13, color: C.ink3 }}>by {job.client?.name} · Posted {new Date(job.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:20, fontWeight:800, color: C.accent }}>{job.budget} ETH</div>
                <StatusBadge status={job.status} />
              </div>
            </div>

            <p style={{ fontSize:14, color: C.ink2, lineHeight:1.7 }}>{job.description.slice(0,200)}{job.description.length > 200 ? '...' : ''}</p>

            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {job.skills?.map(s => <Badge key={s}>{s}</Badge>)}
              <Badge color={C.gold}>{job.experienceLevel}</Badge>
            </div>

            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
              <div style={{ fontSize:12, color: C.ink3 }}>⏰ Deadline: {new Date(job.deadline).toLocaleDateString()} · 👥 {job.proposals?.length || 0} proposals</div>
              {job.status === 'open' && (
                user?.role === 'freelancer' ? (
                  <button onClick={() => { if (!user) { openModal('login'); return; } setApplying(job); }} style={{ ...btn.primary, padding:'8px 20px' }}>
                    Apply Now
                  </button>
                ) : (
                  <button onClick={() => openModal('register')} style={{ ...btn.secondary, padding:'8px 20px', fontSize:13 }}>
                    Login as Freelancer to Apply
                  </button>
                )
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Apply Modal */}
      {applying && (
        <Modal title={`Apply: ${applying.title}`} onClose={() => setApplying(null)}>
          <div style={{ marginBottom:16, padding:12, background: C.bg3, borderRadius:8 }}>
            <div style={{ fontSize:13, color: C.ink3 }}>Budget: <strong style={{ color: C.accent }}>{applying.budget} ETH</strong> · Deadline: {new Date(applying.deadline).toLocaleDateString()}</div>
          </div>
          <Field label="Cover Letter">
            <Textarea placeholder="Explain why you're the best fit for this job..." value={proposal.coverLetter} onChange={e => setProposal(p => ({ ...p, coverLetter: e.target.value }))} style={{ minHeight:120 }} />
          </Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Field label="Your Bid (ETH)">
              <Input type="number" step="0.01" placeholder="e.g. 0.5" value={proposal.bidAmount} onChange={e => setProposal(p => ({ ...p, bidAmount: e.target.value }))} />
            </Field>
            <Field label="Delivery (days)">
              <Input type="number" placeholder="e.g. 14" value={proposal.deliveryDays} onChange={e => setProposal(p => ({ ...p, deliveryDays: e.target.value }))} />
            </Field>
          </div>
          <button
            onClick={() => submitProposal({ coverLetter: proposal.coverLetter, bidAmount: parseFloat(proposal.bidAmount), deliveryDays: parseInt(proposal.deliveryDays) })}
            disabled={submitting || !proposal.coverLetter || !proposal.bidAmount || !proposal.deliveryDays}
            style={{ ...btn.primary, width:'100%', justifyContent:'center', padding:14, opacity: submitting ? 0.7 : 1 }}>
            {submitting ? '⏳ Submitting...' : '📨 Submit Proposal'}
          </button>
        </Modal>
      )}
    </div>
  );
}
