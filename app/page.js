'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import { toast } from 'react-toastify';

function LoginModal({ onClose, onSwitchToSignup }) {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!emailOrPhone.trim() || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { emailOrPhone: emailOrPhone.trim(), password });
      const data = response.data;
      const token = typeof data === 'string' ? data : data?.token || data?.accessToken || data?.access_token;
      if (!token) { toast.error('Login failed: unexpected server response'); return; }
      localStorage.setItem('token', token);
      if (typeof data === 'object') {
        if (data.adminName) localStorage.setItem('adminName', data.adminName);
        if (data.email) localStorage.setItem('adminEmail', data.email);
      }
      toast.success('Login successful!');
      window.location.href = '/dashboard';
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || (typeof err?.response?.data === 'string' ? err.response.data : null) || 'Invalid credentials';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder:text-gray-400 transition-all';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-3xl shadow-2xl border border-gray-100">
        <div className="px-6 pt-6 pb-2 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Welcome back</h2>
            <p className="text-sm text-gray-500 mt-0.5">Sign in to your GymBuddy account</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleLogin} className="px-6 pb-6 pt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email or Phone</label>
            <input type="text" value={emailOrPhone} onChange={(e) => setEmailOrPhone(e.target.value)} placeholder="Enter your email or phone" className={inputCls} autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className={`${inputCls} pr-11`} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5">
                {showPassword
                  ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856A9.97 9.97 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.97 9.97 0 01-1.09 2.57M3 3l18 18" /></svg>
                  : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                }
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className={`w-full py-3 rounded-xl text-sm font-semibold text-white transition-all ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-700 active:scale-95 shadow-lg shadow-violet-200'}`}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{' '}
            <button type="button" onClick={onSwitchToSignup} className="text-violet-600 font-semibold hover:underline">Sign up free</button>
          </p>
        </form>
      </div>
    </div>
  );
}

function SignupModal({ onClose, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    adminName: '', email: '', phone: '', password: '',
    gymName: '', gymAddress: '', gymContactNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSignup = async (e) => {
    e.preventDefault();
    const { adminName, email, phone, password, gymName, gymAddress, gymContactNumber } = formData;
    if (!adminName || !email || !phone || !password || !gymName || !gymAddress || !gymContactNumber) {
      toast.error('Please fill in all fields'); return;
    }
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await api.post('/auth/signup', { adminName, email, phone, password, gymName, gymAddress, gymContactNumber });
      toast.success('Account created! Please sign in.');
      onSwitchToLogin();
    } catch (err) {
      const msg = err?.response?.data?.error || err?.response?.data?.message || 'Signup failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder:text-gray-400 transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]">
        <div className="px-6 pt-6 pb-2 flex items-start justify-between flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Create account</h2>
            <p className="text-sm text-gray-500 mt-0.5">Set up your GymBuddy account in minutes</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSignup} className="px-6 pb-6 pt-4 overflow-y-auto space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-bold text-violet-600 uppercase tracking-widest">Admin Details</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Full Name</label>
                <input value={formData.adminName} onChange={set('adminName')} placeholder="Your full name" className={inputCls} required autoFocus />
              </div>
              <div>
                <label className={labelCls}>Phone</label>
                <input value={formData.phone} onChange={set('phone')} placeholder="Phone number" className={inputCls} required />
              </div>
              <div>
                <label className={labelCls}>Email</label>
                <input type="email" value={formData.email} onChange={set('email')} placeholder="your@email.com" className={inputCls} required />
              </div>
              <div>
                <label className={labelCls}>Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={formData.password} onChange={set('password')} placeholder="Min. 8 characters" className={`${inputCls} pr-10`} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword
                      ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856A9.97 9.97 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.97 9.97 0 01-1.09 2.57M3 3l18 18" /></svg>
                      : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1 border-t border-gray-100">
            <p className="text-xs font-bold text-violet-600 uppercase tracking-widest pt-1">Gym Details</p>
            <div>
              <label className={labelCls}>Gym Name</label>
              <input value={formData.gymName} onChange={set('gymName')} placeholder="Your gym name" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Gym Address</label>
              <input value={formData.gymAddress} onChange={set('gymAddress')} placeholder="Full address" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Gym Contact Number</label>
              <input value={formData.gymContactNumber} onChange={set('gymContactNumber')} placeholder="Gym phone number" className={inputCls} required />
            </div>
          </div>

          <button type="submit" disabled={loading} className={`w-full py-3 rounded-xl text-sm font-semibold text-white transition-all ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-700 active:scale-95 shadow-lg shadow-violet-200'}`}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <button type="button" onClick={onSwitchToLogin} className="text-violet-600 font-semibold hover:underline">Sign in</button>
          </p>
        </form>
      </div>
    </div>
  );
}

const features = [
  { icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', title: 'Member Management', desc: 'Track memberships, renewals, and member details in one place.' },
  { icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', title: 'Dashboard Analytics', desc: 'Real-time insights into gym performance and member activity.' },
  { icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', title: 'Flexible Plans', desc: 'Create custom membership plans tailored to your business.' },
  { icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', title: 'Expiry Tracking', desc: 'Stay on top of renewals with expiry alerts and reminders.' },
  { icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12', title: 'Import & Export', desc: 'Bulk import and export member data via CSV files.' },
  { icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z', title: 'Secure Access', desc: 'JWT-based authentication keeps your data protected.' },
];

export default function Home() {
  const router = useRouter();
  const [modal, setModal] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) { router.replace('/dashboard'); } else { setLoaded(true); }
  }, [router]);

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/8 px-4 sm:px-6 py-4 flex-shrink-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-700 rounded-lg flex items-center justify-center shadow-lg shadow-violet-900/50">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"/>
              </svg>
            </div>
            <span className="font-bold text-base sm:text-lg text-white tracking-tight">GymBuddy</span>
          </div>

          {/* Right nav */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a href="tel:7019788687" className="hidden sm:flex items-center gap-1.5 text-sm text-gray-400 hover:text-violet-400 transition-colors px-3 py-2 rounded-lg hover:bg-white/5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              7019788687
            </a>
            <a href="tel:7019788687" className="sm:hidden p-2 text-gray-400 hover:text-violet-400 transition-colors rounded-lg hover:bg-white/5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </a>
            <button onClick={() => setModal('login')} className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/8 rounded-lg transition-all">
              Login
            </button>
            <button onClick={() => setModal('signup')} className="px-3 sm:px-5 py-2 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all active:scale-95 shadow-lg shadow-violet-900/50">
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-20 sm:py-32 text-center overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-700/20 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-[80px]" />
          <div className="absolute bottom-1/3 right-1/4 w-[250px] h-[250px] bg-indigo-600/10 rounded-full blur-[80px]" />
        </div>

        <div className="relative max-w-3xl mx-auto">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.05]">
            Manage Your Gym,{' '}
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Effortlessly
            </span>
          </h1>
          <p className="text-base sm:text-lg text-gray-400 mb-10 max-w-xl mx-auto leading-relaxed">
            The complete platform for gym owners to manage members, plans, and renewals — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => setModal('signup')} className="w-full sm:w-auto px-8 py-3.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-all text-sm active:scale-95 shadow-xl shadow-violet-900/50">
              Get Started Free
            </button>
            <button onClick={() => setModal('login')} className="w-full sm:w-auto px-8 py-3.5 border border-white/12 hover:border-white/25 hover:bg-white/5 text-gray-300 hover:text-white font-medium rounded-xl transition-all text-sm">
              Sign In →
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 sm:px-6 py-20 border-t border-white/8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-xs font-bold text-gray-500 uppercase tracking-widest mb-10">Everything you need</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map(({ icon, title, desc }) => (
              <div key={title} className="group bg-white/4 border border-white/8 rounded-2xl p-6 hover:bg-white/7 hover:border-violet-500/40 transition-all">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-600/30 to-purple-700/30 border border-violet-500/20 rounded-xl flex items-center justify-center mb-4">
                  <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-white mb-1.5">{title}</h3>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 px-4 sm:px-6 py-5 flex-shrink-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-gradient-to-br from-violet-500 to-purple-700 rounded flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"/>
              </svg>
            </div>
            <span className="font-semibold text-gray-500">GymBuddy</span>
          </div>
          <p>© {new Date().getFullYear()} GymBuddy. All rights reserved.</p>
        </div>
      </footer>

      {modal === 'login' && <LoginModal onClose={() => setModal(null)} onSwitchToSignup={() => setModal('signup')} />}
      {modal === 'signup' && <SignupModal onClose={() => setModal(null)} onSwitchToLogin={() => setModal('login')} />}
    </div>
  );
}
