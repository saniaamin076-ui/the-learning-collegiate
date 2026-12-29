import React, { useEffect, useState } from 'react';
import { Bot, Flag, UserPlus } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const { user } = useAuth();
  const [assistant, setAssistant] = useState(null);
  const [staff, setStaff] = useState([]);
  const [staffForm, setStaffForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'admin',
    password: '',
  });
  const [staffMessage, setStaffMessage] = useState('');

  const loadData = async () => {
    const aRes = await api.get('/admin/assistant/metrics');
    setAssistant(aRes);
    if (user?.role === 'super_admin') {
      const sRes = await api.get('/admin/staff');
      setStaff(sRes.users || []);
    }
  };

  useEffect(() => {
    loadData().catch(() => { });
  }, [user]);

  const toggleAssistant = async () => {
    const nextEnabled = !assistant?.settings?.enabled;
    await api.put('/admin/pages/assistantSettings', {
      title: 'Admissions Support Assistant Settings',
      data: {
        ...assistant?.settings,
        enabled: nextEnabled,
      },
    });
    loadData();
  };

  const createStaff = async (e) => {
    e.preventDefault();
    setStaffMessage('');
    await api.post('/admin/staff', staffForm);
    setStaffMessage('Staff account created.');
    setStaffForm({ fullName: '', email: '', phone: '', role: 'admin', password: '' });
    loadData();
  };

  return (
    <div className="space-y-8 max-w-6xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">Settings &amp; Admissions Assistant</h1>

      {/* Assistant Control & Monitoring (agent.md §12) */}
      <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#142B4A] p-2.5 text-[#E7B64A]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#142B4A]">
                Admissions Support Assistant Control
              </h2>
              <p className="text-xs text-[#667085]">
                Disable immediately if answers need review or knowledge base updates.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleAssistant}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${assistant?.settings?.enabled
              ? 'bg-emerald-100 text-[#21845A]'
              : 'bg-rose-100 text-rose-700'
              }`}
          >
            {assistant?.settings?.enabled ? 'Enabled (Click to Disable)' : 'Disabled (Click to Enable)'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-4 text-center">
          <div className="rounded-xl bg-[#F7F9FC] p-4">
            <p className="text-xl font-bold text-[#142B4A]">{assistant?.metrics?.total ?? 0}</p>
            <p className="text-xs text-[#667085]">Total Interactions</p>
          </div>
          <div className="rounded-xl bg-[#F7F9FC] p-4">
            <p className="text-xl font-bold text-[#21845A]">{assistant?.metrics?.answered ?? 0}</p>
            <p className="text-xs text-[#667085]">Answered from KB</p>
          </div>
          <div className="rounded-xl bg-[#F7F9FC] p-4">
            <p className="text-xl font-bold text-amber-600">{assistant?.metrics?.escalated ?? 0}</p>
            <p className="text-xs text-[#667085]">Escalated to Staff</p>
          </div>
          <div className="rounded-xl bg-[#F7F9FC] p-4">
            <p className="text-xl font-bold text-rose-600">{assistant?.metrics?.reportedIssues ?? 0}</p>
            <p className="text-xs text-[#667085]">Reported Issues</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase text-[#667085]">Recent Assistant Logs</h3>
          {(assistant?.recentLogs || []).slice(0, 6).map((log) => (
            <div
              key={log._id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-3 text-xs"
            >
              <div>
                <span className="font-semibold text-[#142B4A]">&ldquo;{log.userMessage}&rdquo;</span>
                <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium border border-[#E4EAF1]">
                  {log.outcome}
                </span>
              </div>
              {!log.reportedByAdmin ? (
                <button
                  type="button"
                  onClick={async () => {
                    await api.post(`/admin/assistant/logs/${log._id}/report`, {
                      adminNote: 'Flagged by admin for review',
                    });
                    loadData();
                  }}
                  className="inline-flex items-center gap-1 text-rose-700 hover:underline"
                >
                  <Flag className="h-3 w-3" />
                  Report Issue
                </button>
              ) : (
                <span className="text-rose-700 font-semibold">Flagged</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Super Admin Staff Management */}
      {user?.role === 'super_admin' && (
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#142B4A]">
            <UserPlus className="h-5 w-5 text-[#2463A6]" />
            Administrator &amp; Teacher Accounts (Super Admin)
          </h2>

          {staffMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-[#21845A]">
              {staffMessage}
            </div>
          )}

          <form onSubmit={createStaff} className="grid gap-3 sm:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={staffForm.fullName}
              onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={staffForm.email}
              onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
            <select
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
            >
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
            </select>
            <input
              type="password"
              required
              minLength={8}
              placeholder="Initial Password"
              value={staffForm.password}
              onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#142B4A] px-4 py-2 text-sm font-semibold text-white"
            >
              Create Staff
            </button>
          </form>

          <div className="space-y-2 text-sm">
            {staff.map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] px-4 py-2.5"
              >
                <div>
                  <span className="font-semibold text-[#142B4A]">{u.fullName}</span>
                  <span className="ml-2 text-xs text-[#667085]">{u.email}</span>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize border border-[#E4EAF1]">
                  {u.role.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
