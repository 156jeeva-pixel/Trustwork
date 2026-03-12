import React, { useState } from 'react';
import { C, btn, Card, Badge, Stars, Avatar, Spinner, Empty, Input } from '../components/UI';
import { usersAPI } from '../services/api';
import { useApi } from '../hooks/useApi';

export default function FindTalentPage({ setPage, openModal, showToast }) {
  const [filters, setFilters] = useState({});
  const [search,  setSearch]  = useState('');

  const { data: freelancers, loading, error } = useApi(() => usersAPI.getFreelancers(filters), [JSON.stringify(filters)]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, search }));
  };

  return (
    <div style={{ maxWidth:960, margin:'0 auto', padding:'40px 24px' }} className="fade-in">
      <h1 style={{ fontSize:36, fontWeight:800, marginBottom:8 }}>Find Talent</h1>
      <p style={{ color: C.ink3, marginBottom:32 }}>All verified freelancers with blockchain-backed ratings.</p>

      <form onSubmit={handleSearch} style={{ display:'flex', gap:10, marginBottom:32, flexWrap:'wrap' }}>
        <Input placeholder="Search by name or skill..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex:1, minWidth:200 }} />
        <select onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))} style={{ padding:'10px 14px', background: C.bg3, border:`1px solid ${C.border}`, borderRadius:8, color: C.ink, fontSize:14 }}>
          <option value="">Top Rated</option>
          <option value="most_jobs">Most Jobs</option>
          <option value="lowest_rate">Lowest Rate</option>
        </select>
        <button type="submit" style={{ ...btn.primary, padding:'10px 20px' }}>Search</button>
      </form>

      {loading && <Spinner />}
      {error   && <div style={{ color: C.red, textAlign:'center', padding:40 }}>Error: {error}</div>}
      {!loading && freelancers?.length === 0 && <Empty msg="No freelancers found." />}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
        {freelancers?.map(f => (
          <Card key={f._id} style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
              <Avatar name={f.name} size={44} />
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:15 }}>{f.name}</div>
                <div style={{ fontSize:13, color: C.ink3 }}>{f.title || 'Freelancer'}</div>
                <Stars rating={f.rating?.average || 0} />
              </div>
            </div>
            <p style={{ fontSize:13, color: C.ink2, lineHeight:1.6 }}>{f.bio?.slice(0,100) || 'Professional freelancer on TrustWork.'}{f.bio?.length > 100 ? '...' : ''}</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
              {f.skills?.slice(0,4).map(s => <Badge key={s}>{s}</Badge>)}
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:8, borderTop:`1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize:15, fontWeight:700, color: C.accent }}>₹{f.hourlyRate || 0}/hr</div>
                <div style={{ fontSize:12, color: C.ink3 }}>{f.totalJobsCompleted || 0} jobs done</div>
              </div>
              <button onClick={() => openModal('login')} style={{ ...btn.secondary, padding:'7px 14px', fontSize:13 }}>Hire</button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
