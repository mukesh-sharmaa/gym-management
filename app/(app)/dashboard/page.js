'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterExpiringDays, setFilterExpiringDays] = useState(7);
  const [stats, setStats] = useState({ totalMembers: 0, activeMembers: 0, expiredMembers: 0, totalPlans: 0 });

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(date.getDate()).padStart(2, '0')} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [membersRes, plansRes] = await Promise.all([api.get('/members'), api.get('/plans')]);
      const membersData = membersRes.data || [];
      const plansData = plansRes.data || [];
      setMembers(membersData);
      const today = new Date();
      setStats({
        totalMembers: membersData.length,
        activeMembers: membersData.filter((m) => m.endDate && new Date(m.endDate) >= today).length,
        expiredMembers: membersData.filter((m) => m.endDate && new Date(m.endDate) < today).length,
        totalPlans: plansData.length,
      });
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const expiringList = () => {
    const today = new Date();
    const upto = new Date();
    upto.setDate(upto.getDate() + (filterExpiringDays || 7));
    return members.filter((m) => {
      if (!m.endDate) return false;
      const ed = new Date(m.endDate);
      return ed >= today && ed <= upto;
    });
  };

  const statCards = [
    {
      title: 'Total Members',
      value: stats.totalMembers,
      link: '/members',
      iconBg: 'bg-blue-500/10 border border-blue-500/20',
      iconColor: 'text-blue-400',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
    },
    {
      title: 'Active Members',
      value: stats.activeMembers,
      link: '/members',
      iconBg: 'bg-emerald-500/10 border border-emerald-500/20',
      iconColor: 'text-emerald-400',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    },
    {
      title: 'Expired Members',
      value: stats.expiredMembers,
      link: '/members',
      iconBg: 'bg-red-500/10 border border-red-500/20',
      iconColor: 'text-red-400',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    },
    {
      title: 'Total Plans',
      value: stats.totalPlans,
      link: '/plans',
      iconBg: 'bg-violet-500/10 border border-violet-500/20',
      iconColor: 'text-violet-400',
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
    },
  ];

  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <div className="max-w-7xl mx-auto">

        <div className="mb-7">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Welcome back — here&apos;s what&apos;s happening at your gym.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map(({ title, value, link, iconBg, iconColor, icon }) => (
            <Link key={title} href={link} className="group bg-white/[0.04] rounded-xl border border-white/[0.08] p-5 hover:border-violet-500/40 hover:bg-white/[0.07] transition-all duration-200">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-9 h-9 ${iconBg} ${iconColor} rounded-lg flex items-center justify-center`}>
                  {icon}
                </div>
                <svg className="w-4 h-4 text-gray-600 group-hover:text-violet-400 transition-colors mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">{value}</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{title}</p>
            </Link>
          ))}
        </div>

        <div className="bg-white/[0.04] rounded-xl border border-white/[0.08] mb-6 overflow-hidden">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-5 py-4 border-b border-white/[0.08]">
            <div>
              <h2 className="text-base font-semibold text-white">Expiring Memberships</h2>
              <p className="text-xs text-gray-500 mt-0.5">Members whose memberships expire soon</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Within</span>
              <input
                type="number"
                min="1"
                value={filterExpiringDays}
                onChange={(e) => setFilterExpiringDays(Math.max(1, +e.target.value))}
                className="w-16 px-2.5 py-1.5 text-sm border border-white/[0.10] rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none text-center bg-white/5 text-white"
              />
              <span className="text-sm text-gray-500">days</span>
              <span className="ml-1 px-2.5 py-1 bg-amber-500/15 text-amber-400 text-xs font-semibold rounded-full border border-amber-500/20">
                {expiringList().length}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : expiringList().length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-500">No memberships expiring in the next {filterExpiringDays} days</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/[0.08]">
                    {['Name', 'Phone', 'Plan', 'Expires On', 'Days Left'].map((h, i) => (
                      <th key={h} className={`px-5 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${i === 1 ? 'hidden md:table-cell' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {expiringList().map((m) => {
                    const daysLeft = Math.ceil((new Date(m.endDate) - new Date()) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-5 py-3 text-sm font-medium text-white">{m.name}</td>
                        <td className="px-5 py-3 text-sm text-gray-400 hidden md:table-cell">{m.phone || '-'}</td>
                        <td className="px-5 py-3 text-sm text-gray-400">{m.plan?.planName ?? '-'}</td>
                        <td className="px-5 py-3 text-sm text-gray-400">{formatDate(m.endDate)}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${daysLeft <= 3 ? 'bg-red-500/15 text-red-400 border border-red-500/20' : daysLeft <= 7 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20'}`}>
                            {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/members" className="group bg-white/[0.04] rounded-xl border border-white/[0.08] p-5 hover:border-violet-500/40 hover:bg-white/[0.07] transition-all duration-200 flex items-center gap-4">
            <div className="w-10 h-10 bg-violet-500/10 border border-violet-500/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-violet-500/20 transition-colors">
              <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Add New Member</h3>
              <p className="text-xs text-gray-500 mt-0.5">Register a new gym member</p>
            </div>
            <svg className="w-4 h-4 text-gray-600 group-hover:text-violet-400 ml-auto transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <Link href="/plans" className="group bg-white/[0.04] rounded-xl border border-white/[0.08] p-5 hover:border-violet-500/40 hover:bg-white/[0.07] transition-all duration-200 flex items-center gap-4">
            <div className="w-10 h-10 bg-violet-500/10 border border-violet-500/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-violet-500/20 transition-colors">
              <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Manage Plans</h3>
              <p className="text-xs text-gray-500 mt-0.5">View and edit membership plans</p>
            </div>
            <svg className="w-4 h-4 text-gray-600 group-hover:text-violet-400 ml-auto transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

      </div>
    </div>
  );
}
