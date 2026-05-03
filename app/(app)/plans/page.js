'use client';
import { useEffect, useState } from 'react';
import api from '@/services/api';
import { toast } from 'react-toastify';

function DeleteConfirmModal({ planName, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50 p-4">
      <div className="bg-[#0f0f18] border border-white/[0.08] p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-center w-14 h-14 mx-auto mb-4 bg-red-500/10 border border-red-500/20 rounded-full">
          <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-center mb-1.5 text-white">Delete Plan?</h3>
        <p className="text-center text-sm text-gray-400 mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-200">{planName}</span>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors text-sm font-medium text-gray-300">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">Delete</button>
        </div>
      </div>
    </div>
  );
}

function PlanForm({ initial, onClose, onSaved }) {
  const [planName, setPlanName] = useState(initial?.planName || '');
  const [durationInMonths, setDurationInMonths] = useState(initial?.durationInMonths || 1);
  const [price, setPrice] = useState(initial?.price || 0);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (initial?.id) {
        await api.put(`/plans/${initial.id}`, { planName, durationInMonths: +durationInMonths, price: +price });
        toast.success('Plan updated successfully');
      } else {
        await api.post('/plans', { planName, durationInMonths: +durationInMonths, price: +price });
        toast.success('Plan created successfully');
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
      <form onSubmit={submit} className="bg-[#0f0f18] border border-white/[0.08] rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-white/[0.08]">
          <h3 className="text-lg font-bold text-white">{initial?.id ? 'Edit Plan' : 'Add Plan'}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{initial?.id ? 'Update plan details below' : 'Create a new membership plan'}</p>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className={labelCls}>Plan Name</label>
            <input value={planName} onChange={(e) => setPlanName(e.target.value)} className={inputCls} placeholder="e.g. Monthly Basic" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Duration (months)</label>
              <input type="number" min="1" value={durationInMonths} onChange={(e) => setDurationInMonths(e.target.value)} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Price (₹)</label>
              <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} required />
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-white/[0.08] flex justify-end gap-3 bg-white/[0.02] rounded-b-2xl">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 border border-white/[0.10] rounded-lg hover:bg-white/5 transition-colors">Cancel</button>
          <button type="submit" className="px-5 py-2 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors shadow-lg shadow-violet-900/30">{initial?.id ? 'Save Changes' : 'Add Plan'}</button>
        </div>
      </form>
    </div>
  );
}

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePlan, setDeletePlan] = useState(null);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await api.get('/plans');
      setPlans(res.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchPlans(); }, []);

  const onConfirmDelete = async () => {
    if (!deletePlan) return;
    try {
      await api.delete(`/plans/${deletePlan.id}`);
      toast.success('Plan deleted successfully');
      setShowDeleteConfirm(false);
      setDeletePlan(null);
      fetchPlans();
    } catch {}
  };

  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Plans</h1>
            <p className="text-sm text-gray-500 mt-0.5">{plans.length} membership plan{plans.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors shadow-lg shadow-violet-900/30"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Plan
          </button>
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
                    {['ID', 'Plan Name', 'Duration', 'Price', 'Actions'].map((h, i) => (
                      <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${i === 4 ? 'text-center' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {plans.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-5 py-3.5 text-sm whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-white/5 text-gray-400 border border-white/[0.08]">#{p.id}</span>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-white whitespace-nowrap">{p.planName}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-400 whitespace-nowrap">
                        {p.durationInMonths} month{p.durationInMonths !== 1 ? 's' : ''}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-medium text-white whitespace-nowrap">₹{p.price.toLocaleString()}</td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex justify-center items-center gap-1">
                          <button
                            onClick={() => { setEditing(p); setShowForm(true); }}
                            title="Edit"
                            className="p-1.5 text-gray-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button
                            onClick={() => { setDeletePlan(p); setShowDeleteConfirm(true); }}
                            title="Delete"
                            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {plans.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-5 py-12 text-center text-sm text-gray-500">
                        No plans yet — add your first plan to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showForm && <PlanForm initial={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetchPlans(); }} />}
      {showDeleteConfirm && deletePlan && <DeleteConfirmModal planName={deletePlan.planName} onConfirm={onConfirmDelete} onCancel={() => { setShowDeleteConfirm(false); setDeletePlan(null); }} />}
    </div>
  );
}
