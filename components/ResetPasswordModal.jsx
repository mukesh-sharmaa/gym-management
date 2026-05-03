'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '@/services/api';
import { toast } from 'react-toastify';

export default function ResetPasswordModal({ onClose }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) { toast.error('Please fill in all password fields'); return; }
    if (newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return; }

    setLoading(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully! Logging out...');
      localStorage.removeItem('token');
      localStorage.removeItem('adminName');
      localStorage.removeItem('adminEmail');
      setTimeout(() => { window.location.href = '/login'; }, 1500);
    } catch (error) {
      const message = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to change password';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const EyeIcon = ({ visible }) => visible ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
  );

  const inputCls = 'w-full px-3 py-2.5 pr-10 text-sm border border-white/[0.10] rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none bg-white/5 text-white placeholder:text-gray-500 transition-all';

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0f0f18] border border-white/[0.08] rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/[0.08]">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            Reset Password
          </h2>
          <button onClick={onClose} className="p-1.5 text-gray-500 hover:text-gray-300 hover:bg-white/5 rounded-lg transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-5">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-4">
            <p className="text-xs text-amber-400">After changing your password, you will be automatically logged out for security reasons. You&apos;ll need to log in again with your new password.</p>
          </div>
          <form onSubmit={handleResetPassword} className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">Current Password</label>
              <div className="relative">
                <input type={showCurrentPassword ? 'text' : 'password'} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Enter current password" className={inputCls} />
                <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  <EyeIcon visible={showCurrentPassword} />
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">New Password</label>
              <div className="relative">
                <input type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password (min. 8 characters)" className={inputCls} />
                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  <EyeIcon visible={showNewPassword} />
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-1">Minimum 8 characters required</p>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={loading} className={`flex-1 py-2.5 rounded-lg font-medium text-sm text-white transition-colors ${loading ? 'bg-gray-700 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-500 shadow-lg shadow-violet-900/30'}`}>
                {loading ? 'Saving...' : 'Save Password'}
              </button>
              <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-white/[0.10] hover:bg-white/5 rounded-lg font-medium text-sm text-gray-300 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
