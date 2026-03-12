const BASE = '/api';

const headers = () => {
  const token = localStorage.getItem('tw_token');
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
};

const req = async (method, url, body) => {
  const opts = { method, headers: headers() };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(`${BASE}${url}`, opts);
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Something went wrong');
  return data;
};

export const authAPI = {
  register: (name, email, password, role) => req('POST', '/auth/register', { name, email, password, role }),
  login:    (email, password)             => req('POST', '/auth/login', { email, password }),
  getMe:    ()                            => req('GET',  '/auth/me'),
  updateProfile: (data)                   => req('PUT',  '/auth/updateprofile', data),
};

export const jobsAPI = {
  getAll:         (filters = {}) => req('GET',  `/jobs?${new URLSearchParams(filters)}`),
  getOne:         (id)           => req('GET',  `/jobs/${id}`),
  create:         (data)         => req('POST', '/jobs', data),
  getMy:          ()             => req('GET',  '/jobs/my'),
  getAssigned:    ()             => req('GET',  '/jobs/assigned'),
  submitProposal: (jobId, data)  => req('POST', `/jobs/${jobId}/proposals`, data),
  acceptProposal: (jobId, pid)   => req('PUT',  `/jobs/${jobId}/proposals/${pid}/accept`),
  submitWork:     (jobId, note)  => req('PUT',  `/jobs/${jobId}/submit`, { note }),
};

export const contractsAPI = {
  getMy:          ()             => req('GET',  '/contracts/my'),
  getAll:         (f = {})       => req('GET',  `/contracts?${new URLSearchParams(f)}`),
  create:         (data)         => req('POST', '/contracts', data),
  recordEscrow:   (id, txHash)   => req('PUT',  `/contracts/${id}/escrow`, { txHash }),
  approveRelease: (id, data)     => req('PUT',  `/contracts/${id}/approve`, data),
  openDispute:    (id, reason)   => req('PUT',  `/contracts/${id}/dispute`, { reason }),
};

export const usersAPI = {
  getFreelancers:   (f = {})  => req('GET', `/users/freelancers?${new URLSearchParams(f)}`),
  getProfile:       (id)      => req('GET', `/users/${id}`),
  getNotifications: ()        => req('GET', '/users/notifications'),
  markRead:         ()        => req('PUT', '/users/notifications/read'),
};

export const adminAPI = {
  getStats:              ()           => req('GET', '/admin/stats'),
  getPendingFreelancers: ()           => req('GET', '/admin/pending-freelancers'),
  approveFreelancer:     (id)         => req('PUT', `/admin/users/${id}/approve`),
  rejectUser:            (id, action) => req('PUT', `/admin/users/${id}/reject`, { action }),
  getAllUsers:            (f = {})    => req('GET', `/admin/users?${new URLSearchParams(f)}`),
  getDisputes:           ()           => req('GET', '/admin/disputes'),
  resolveDispute:        (id, resolution, adminNote) => req('PUT', `/contracts/${id}/resolve`, { resolution, adminNote }),
  getTransactions:       ()           => req('GET', '/admin/transactions'),
};
