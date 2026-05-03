'use client';
import { useEffect, useState } from 'react';
import api from '@/services/api';
import { toast } from 'react-toastify';

const ITEMS_PER_PAGE = 20;

function DeleteConfirmModal({ memberName, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50 p-4">
      <div className="bg-[#0f0f18] border border-white/[0.08] p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-center w-14 h-14 mx-auto mb-4 bg-red-500/10 border border-red-500/20 rounded-full">
          <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-center mb-1.5 text-white">Delete Member?</h3>
        <p className="text-center text-sm text-gray-400 mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-200">{memberName}</span>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors text-sm font-medium text-gray-300">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">Delete</button>
        </div>
      </div>
    </div>
  );
}

function MemberForm({ initial = null, plans = [], onClose, onSaved }) {
  const [name, setName] = useState(initial?.name || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [phone, setPhone] = useState(initial?.phone || '');
  const [planId, setPlanId] = useState(initial?.plan?.id || plans[0]?.id || '');
  const [startDate, setStartDate] = useState(initial?.startDate ? initial.startDate.slice(0, 10) : '');
  const [endDate, setEndDate] = useState(initial?.endDate ? initial.endDate.slice(0, 10) : '');

  useEffect(() => {
    if (!initial && startDate && planId) {
      const p = plans.find((pl) => String(pl.id) === String(planId));
      if (p) {
        const dt = new Date(startDate);
        dt.setMonth(dt.getMonth() + (p.durationInMonths || 0));
        setEndDate(dt.toISOString().slice(0, 10));
      }
    }
  }, [planId, startDate]);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !planId || !startDate || !endDate) {
      toast.error('Please fill all required fields (email is optional)');
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (!initial && start < today) { toast.error('Start date cannot be in the past'); return; }
    if (end < start) { toast.error('End date cannot be before start date'); return; }

    try {
      const payload = { name: name.trim(), phone: phone.trim(), email: email.trim() || null, planId: +planId, startDate, endDate };
      if (initial?.id) {
        await api.put(`/members/${initial.id}`, payload);
        toast.success('Member updated');
      } else {
        await api.post('/members', payload);
        toast.success('Member created');
      }
      onSaved();
    } catch {
      // handled by interceptor
    }
  };

  const inputCls = 'w-full px-3 py-2.5 text-sm border border-white/[0.10] rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none bg-white/5 text-white placeholder:text-gray-500 transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide';

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-40 p-4">
      <form onSubmit={submit} className="bg-[#0f0f18] border border-white/[0.08] rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-white/[0.08]">
          <h3 className="text-lg font-bold text-white">{initial?.id ? 'Edit Member' : 'Add Member'}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{initial?.id ? 'Update member details below' : 'Fill in the details to register a new member'}</p>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Full name" required />
            </div>
            <div>
              <label className={labelCls}>Phone *</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} placeholder="Phone number" required />
            </div>
          </div>
          <div>
            <label className={labelCls}>Email <span className="text-gray-600 normal-case font-normal">(optional)</span></label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className={inputCls} placeholder="email@example.com" />
          </div>
          <div>
            <label className={labelCls}>Plan *</label>
            <select value={planId} onChange={(e) => setPlanId(e.target.value)} className={`${inputCls} bg-[#0f0f18]`} required>
              <option value="" disabled>Select a gym plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.planName} — {p.durationInMonths} month{p.durationInMonths !== 1 ? 's' : ''} (₹{p.price})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Start Date *</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} min={!initial ? new Date().toISOString().split('T')[0] : undefined} className={`${inputCls} [color-scheme:dark]`} required />
            </div>
            <div>
              <label className={labelCls}>End Date *</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate || undefined} className={`${inputCls} [color-scheme:dark]`} required />
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-white/[0.08] flex justify-end gap-3 bg-white/[0.02] rounded-b-2xl">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors">Cancel</button>
          <button type="submit" className="px-5 py-2 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors shadow-lg shadow-violet-900/30">{initial?.id ? 'Save Changes' : 'Add Member'}</button>
        </div>
      </form>
    </div>
  );
}

function RenewModal({ member, plans = [], onClose, onRenewed }) {
  const [newEndDate, setNewEndDate] = useState(member?.endDate ? member.endDate.slice(0, 10) : '');
  const [planId, setPlanId] = useState(member?.plan?.id || member?.planId || plans[0]?.id || '');

  const submit = async (e) => {
    e.preventDefault();
    if (!planId || !newEndDate) { toast.error('Please select a plan and end date'); return; }
    if (new Date(newEndDate) < new Date(member.endDate)) { toast.error('New end date cannot be before current end date'); return; }
    try {
      await api.put(`/members/${member.id}/renew`, { planId: +planId, newEndDate });
      toast.success('Membership renewed');
      onRenewed();
    } catch {}
  };

  const inputCls = 'w-full px-3 py-2.5 text-sm border border-white/[0.10] rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none bg-white/5 text-white placeholder:text-gray-500';
  const labelCls = 'block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide';

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-40 p-4">
      <form onSubmit={submit} className="bg-[#0f0f18] border border-white/[0.08] rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-white/[0.08]">
          <h3 className="text-lg font-bold text-white">Renew Membership</h3>
          <p className="text-xs text-gray-500 mt-0.5">{member.name}</p>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className={labelCls}>Select Plan *</label>
            <select value={planId} onChange={(e) => setPlanId(e.target.value)} className={`${inputCls} bg-[#0f0f18]`} required>
              <option value="" disabled>Select a gym plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.planName} — {p.durationInMonths} month{p.durationInMonths !== 1 ? 's' : ''} (₹{p.price})</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>New End Date *</label>
            <input type="date" value={newEndDate} onChange={(e) => setNewEndDate(e.target.value)} min={member?.endDate ? member.endDate.slice(0, 10) : undefined} className={`${inputCls} [color-scheme:dark]`} required />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-white/[0.08] flex justify-end gap-3 bg-white/[0.02] rounded-b-2xl">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors">Cancel</button>
          <button type="submit" className="px-5 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-900/30">Renew</button>
        </div>
      </form>
    </div>
  );
}

export default function Members() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showRenew, setShowRenew] = useState(false);
  const [renewMember, setRenewMember] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteMember, setDeleteMember] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(date.getDate()).padStart(2, '0')} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
  };

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/members');
      setMembers(res.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    api.get('/plans').then((res) => setPlans(res.data || [])).catch(() => {});
    fetchMembers();
  }, []);

  useEffect(() => { setCurrentPage(1); }, [searchQuery]);

  const onConfirmDelete = async () => {
    if (!deleteMember) return;
    try {
      await api.delete(`/members/${deleteMember.id}`);
      toast.success('Member deleted');
      setShowDeleteConfirm(false);
      setDeleteMember(null);
      fetchMembers();
    } catch {}
  };

  const exportToCSV = () => {
    if (filteredMembers.length === 0) { toast.error('No members to export'); return; }
    const headers = ['Name', 'Phone', 'Email', 'PlanId', 'StartDate', 'EndDate'];
    const csvData = filteredMembers.map((m) => [m.name || '', m.phone || '', m.email || '', m.planId || m.plan?.id || '', m.startDate || '', m.endDate || '']);
    const csv = [headers.join(','), ...csvData.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`);
    link.setAttribute('download', `members_${new Date().toISOString().slice(0, 10)}.csv`);
    link.click();
    toast.success(`Exported ${filteredMembers.length} members`);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.csv')) { toast.error('Please select a CSV file'); e.target.value = ''; return; }
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/members/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const message = response.data;
      if (message.includes('Successfully imported')) { toast.success(message, { autoClose: 4000 }); fetchMembers(); }
      else { toast.info(message, { autoClose: 4000 }); fetchMembers(); }
    } catch (err) {
      toast.error(err?.response?.data || 'Failed to import members', { autoClose: 4000 });
    }
    e.target.value = '';
  };

  const filteredMembers = members.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return m.name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q) || m.phone?.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filteredMembers.length / ITEMS_PER_PAGE);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Members</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {members.length} total member{members.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members..."
                className="w-full pl-9 pr-8 py-2 text-sm border border-white/[0.10] rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none bg-white/5 text-white placeholder:text-gray-500"
              />
              <svg className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              )}
            </div>
            <button
              onClick={() => { setEditing(null); setShowForm(true); }}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors shadow-lg shadow-violet-900/30 whitespace-nowrap"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              <span className="hidden sm:inline">Add Member</span>
            </button>
            <button onClick={exportToCSV} title="Export CSV" className="p-2 text-sm border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-gray-200">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </button>
            <label title="Import CSV" className="p-2 text-sm border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-gray-200 cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              <input type="file" accept=".csv" onChange={handleImport} className="hidden" />
            </label>
            <button onClick={fetchMembers} title="Refresh" className="p-2 text-sm border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-gray-200">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white/[0.04] rounded-xl border border-white/[0.08] p-12 text-center">
            <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <div className="bg-white/[0.04] rounded-xl border border-white/[0.08] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/[0.08]">
                    {['Name', 'Phone', 'Email', 'Plan', 'Start', 'Expires', 'Status', 'Actions'].map((h, i) => (
                      <th
                        key={h}
                        className={`px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${[2, 6, 7].includes(i) ? 'text-center' : 'text-left'} ${i === 1 ? 'hidden md:table-cell' : ''} ${i === 2 ? 'hidden lg:table-cell' : ''} ${i === 4 ? 'hidden sm:table-cell' : ''}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {paginatedMembers.map((m) => {
                    const daysLeft = m.endDate ? Math.ceil((new Date(m.endDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
                    const isExpired = daysLeft !== null && daysLeft < 0;
                    return (
                      <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-4 py-3 text-sm font-semibold text-white whitespace-nowrap">{m.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-400 hidden md:table-cell whitespace-nowrap">{m.phone || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-400 hidden lg:table-cell whitespace-nowrap">{m.email || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">{m.plan?.planName ?? '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-400 hidden sm:table-cell whitespace-nowrap">{formatDate(m.startDate)}</td>
                        <td className={`px-4 py-3 text-sm whitespace-nowrap font-medium ${isExpired ? 'text-red-400' : 'text-gray-400'}`}>{formatDate(m.endDate)}</td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {daysLeft !== null ? (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              daysLeft < 0 ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                              daysLeft <= 7 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
                              daysLeft <= 30 ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20' :
                              'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              {daysLeft < 0 ? 'Expired' : `${daysLeft}d left`}
                            </span>
                          ) : <span className="text-gray-600">—</span>}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="flex justify-center items-center gap-1">
                            <button
                              onClick={() => { setEditing(m); setShowForm(true); }}
                              title="Edit"
                              className="p-1.5 text-gray-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </button>
                            <button
                              onClick={() => { setRenewMember(m); setShowRenew(true); }}
                              title="Renew"
                              className="p-1.5 text-gray-500 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            </button>
                            <button
                              onClick={() => { setDeleteMember(m); setShowDeleteConfirm(true); }}
                              title="Delete"
                              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-4 py-12 text-center">
                        <div className="text-gray-500 text-sm">
                          {searchQuery ? `No members found matching "${searchQuery}"` : 'No members yet'}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.08] bg-white/[0.02]">
                <p className="text-xs text-gray-500">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredMembers.length)} of {filteredMembers.length} members
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 text-xs font-medium border border-white/[0.10] rounded-lg hover:bg-white/5 text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                      .reduce((acc, p, idx, arr) => {
                        if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((item, idx) =>
                        item === '...' ? (
                          <span key={`ellipsis-${idx}`} className="px-1 text-xs text-gray-500">…</span>
                        ) : (
                          <button
                            key={item}
                            onClick={() => setCurrentPage(item)}
                            className={`w-7 h-7 text-xs font-medium rounded-lg transition-colors ${
                              currentPage === item
                                ? 'bg-violet-600 text-white'
                                : 'text-gray-400 hover:bg-white/5 border border-white/[0.10]'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}
                  </div>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 text-xs font-medium border border-white/[0.10] rounded-lg hover:bg-white/5 text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && <MemberForm initial={editing} plans={plans} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetchMembers(); }} />}
      {showRenew && renewMember && <RenewModal member={renewMember} plans={plans} onClose={() => { setRenewMember(null); setShowRenew(false); }} onRenewed={() => { setRenewMember(null); setShowRenew(false); fetchMembers(); }} />}
      {showDeleteConfirm && deleteMember && <DeleteConfirmModal memberName={deleteMember.name} onConfirm={onConfirmDelete} onCancel={() => { setShowDeleteConfirm(false); setDeleteMember(null); }} />}
    </div>
  );
}
