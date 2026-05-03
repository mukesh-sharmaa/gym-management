'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '@/services/api';
import { toast } from 'react-toastify';

export default function ProfileModal({ onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    api.get('/auth/profile')
      .then((res) => setProfile(res.data))
      .catch(() => toast.error('Failed to fetch profile'))
      .finally(() => setLoading(false));
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0f0f18] border border-white/[0.08] rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/[0.08]">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            Profile Details
          </h2>
          <button onClick={onClose} className="p-1.5 text-gray-500 hover:text-gray-300 hover:bg-white/5 rounded-lg transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : profile ? (
            <div className="space-y-4">
              <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-widest mb-3">Admin Information</h3>
                <div className="space-y-3">
                  {[['Name', profile.adminName], ['Email', profile.email], ['Phone', profile.phone]].map(([label, value]) => (
                    <div key={label}>
                      <label className="text-xs font-medium text-gray-500">{label}</label>
                      <p className="text-sm text-white font-semibold mt-0.5 break-all">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3">Gym Information</h3>
                <div className="space-y-3">
                  {[['Gym Name', profile.gymName], ['Address', profile.gymAddress], ['Contact Number', profile.gymContactNumber]].map(([label, value]) => (
                    <div key={label}>
                      <label className="text-xs font-medium text-gray-500">{label}</label>
                      <p className="text-sm text-white font-semibold mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500"><p className="text-sm">Failed to load profile data</p></div>
          )}
        </div>
        <div className="flex justify-end px-5 py-4 border-t border-white/[0.08] bg-white/[0.02] rounded-b-2xl">
          <button onClick={onClose} className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-violet-900/30">Close</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
