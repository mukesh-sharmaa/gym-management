'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import ProfileModal from './ProfileModal';
import ResetPasswordModal from './ResetPasswordModal';

export default function Navbar() {
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!showDropdown) return;
    const handler = (e) => {
      if (!dropdownRef.current?.contains(e.target)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showDropdown]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminName');
    localStorage.removeItem('adminEmail');
    window.location.href = '/login';
  };

  const [adminName, setAdminName] = useState('');

  useEffect(() => {
    setAdminName(localStorage.getItem('adminName') || '');
  }, []);

  const isActive = (path) => pathname === path || (path === '/dashboard' && pathname === '/');
  const initial = adminName?.[0]?.toUpperCase() || 'A';

  return (
    <nav className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-700 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-900/50">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"/>
              </svg>
            </div>
            <span className="hidden sm:block text-white font-bold text-base tracking-tight">GymBuddy</span>
          </div>

          <div className="flex items-center gap-0.5">
            {[{ href: '/dashboard', label: 'Dashboard' }, { href: '/plans', label: 'Plans' }, { href: '/members', label: 'Members' }].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-150 ${
                  isActive(href)
                    ? 'bg-violet-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all duration-150 ${
              showDropdown ? 'bg-white/10' : 'hover:bg-white/[0.08]'
            }`}
          >
            <div className="w-7 h-7 bg-gradient-to-br from-violet-500 to-purple-700 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {initial}
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-300 max-w-[120px] truncate">
              {adminName || 'Admin'}
            </span>
            <svg className="w-3.5 h-3.5 text-gray-500 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showDropdown && (
              <div className="absolute right-0 mt-2 w-52 bg-[#0f0f18] rounded-xl shadow-2xl border border-white/[0.08] overflow-hidden z-20">
                <div className="px-4 py-3 border-b border-white/[0.08]">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Signed in as</p>
                  <p className="text-sm font-semibold text-gray-200 mt-0.5 truncate">{adminName || 'Admin'}</p>
                </div>
                <div className="p-1.5">
                  <button
                    onClick={() => { setShowDropdown(false); setShowProfileModal(true); }}
                    className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg flex items-center gap-2.5 transition-colors"
                  >
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    View Profile
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); setShowResetPasswordModal(true); }}
                    className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-lg flex items-center gap-2.5 transition-colors"
                  >
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    Reset Password
                  </button>
                  <div className="my-1 border-t border-white/[0.08]" />
                  <button
                    onClick={logout}
                    className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg flex items-center gap-2.5 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Logout
                  </button>
                </div>
              </div>
          )}

        </div>
      </div>

      {showProfileModal && <ProfileModal onClose={() => setShowProfileModal(false)} />}
      {showResetPasswordModal && <ResetPasswordModal onClose={() => setShowResetPasswordModal(false)} />}
    </nav>
  );
}
