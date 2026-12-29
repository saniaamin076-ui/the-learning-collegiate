import React, { useEffect, useState, useCallback } from 'react';
import { Search, UserPlus, CheckCircle2, Copy } from 'lucide-react';
import { api } from '../../services/api';

const STATUS_OPTIONS = ['new', 'contacted', 'under_review', 'approved', 'rejected', 'enrolled'];

export default function AdminAdmissions() {
  const [enquiries, setEnquiries] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [classes, setClasses] = useState([]);
  const [tab, setTab] = useState('admissions');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('new');
  const [approveEmail, setApproveEmail] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [activationResult, setActivationResult] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    const [aRes, cRes, cgRes] = await Promise.all([
      api.get(`/admin/admissions?status=${statusFilter}&search=${encodeURIComponent(search)}`),
      api.get('/admin/contacts'),
      api.get('/admin/classes'),
    ]);
    setEnquiries(aRes.enquiries || []);
    setContacts(cRes.contacts || []);
    setClasses(cgRes.classes || []);
  }, [statusFilter, search]);

  useEffect(() => {
    loadData().catch(() => {});
  }, [loadData]);

  const openDrawer = (enq) => {
    setSelected(enq);
    setNotes(enq.adminNotes || '');
    setNextStatus(enq.status);
    setApproveEmail(enq.email || '');
    setSelectedClassIds([]);
    setActivationResult(null);
    setMessage('');
    setError('');
  };

  const handleUpdateStatus = async () => {
    if (!selected) return;
    setError('');
    setMessage('');
    try {
      await api.patch(`/admin/admissions/${selected._id}/status`, {
        status: nextStatus,
        adminNotes: notes,
      });
      setMessage('Enquiry status updated.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApproveAndCreate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setMessage('');
    try {
      const res = await api.post(`/admin/admissions/${selected._id}/approve-student`, {
        email: approveEmail,
        classGroupIds: selectedClassIds,
        adminNotes: notes,
      });
      setActivationResult(res);
      setMessage(`Student account created (${res.student.profile.studentCode}).`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#142B4A]">Enquiries &amp; Admissions</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('admissions')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === 'admissions'
                ? 'bg-[#142B4A] text-white'
                : 'border border-[#E4EAF1] bg-white text-[#172334]'
            }`}
          >
            Admission Enquiries ({enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === 'contacts'
                ? 'bg-[#142B4A] text-white'
                : 'border border-[#E4EAF1] bg-white text-[#172334]'
            }`}
          >
            Contact Messages ({contacts.length})
          </button>
        </div>
      </div>

      {tab === 'admissions' ? (
        <>
          <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E4EAF1] bg-white p-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#667085]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student name, phone, ref code..."
                className="w-full rounded-xl border border-[#E4EAF1] pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E4EAF1] bg-white px-3.5 py-2 text-sm"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E4EAF1] bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4EAF1] bg-[#F7F9FC] text-xs uppercase text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Programme</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4EAF1]">
                {enquiries.map((e) => (
                  <tr key={e._id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#142B4A]">
                      {e.referenceCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#142B4A]">{e.studentName}</p>
                      {e.guardianName && (
                        <p className="text-xs text-[#667085]">Guardian: {e.guardianName}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span>{e.courseTitleSnapshot || e.courseId?.title}</span>
                      {e.studyGroup && (
                        <p className="text-xs text-[#2463A6]">{e.studyGroup}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#667085]">
                      <p>{e.phone}</p>
                      <p>{e.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#F7F9FC] border border-[#E4EAF1] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#142B4A]">
                        {e.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openDrawer(e)}
                        className="rounded-lg bg-[#142B4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2463A6]"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {contacts.map((c) => (
            <div key={c._id} className="rounded-2xl border border-[#E4EAF1] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#2463A6]">{c.referenceCode}</span>
                  <h3 className="text-base font-bold text-[#142B4A]">{c.subject}</h3>
                  <p className="text-xs text-[#667085]">
                    {c.name} &bull; {c.phone} {c.email ? `• ${c.email}` : ''}
                  </p>
                </div>
                <select
                  value={c.status}
                  onChange={async (e) => {
                    await api.patch(`/admin/contacts/${c._id}/status`, { status: e.target.value });
                    loadData();
                  }}
                  className="rounded-lg border border-[#E4EAF1] px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="new">New</option>
                  <option value="replied">Replied</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <p className="mt-3 text-sm text-[#172334]">{c.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Review & Approval Modal / Panel */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#E4EAF1] pb-4">
              <div>
                <p className="font-mono text-xs text-[#2463A6]">{selected.referenceCode}</p>
                <h2 className="text-lg font-bold text-[#142B4A]">{selected.studentName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#E4EAF1] px-3 py-1.5 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            {message && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-[#21845A]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <div className="rounded-xl bg-[#F7F9FC] p-4 text-xs space-y-1.5">
              <p><strong>Programme:</strong> {selected.courseTitleSnapshot}</p>
              {selected.studyGroup && <p><strong>Study Group:</strong> {selected.studyGroup}</p>}
              <p><strong>Phone:</strong> {selected.phone}</p>
              <p><strong>Email:</strong> {selected.email || 'Not provided'}</p>
              <p><strong>Previous Education:</strong> {selected.previousEducation || 'Not provided'}</p>
              {selected.message && <p><strong>Message:</strong> {selected.message}</p>}
            </div>

            <div className="space-y-3 border-t border-[#E4EAF1] pt-4">
              <h3 className="text-sm font-bold text-[#142B4A]">Update Status &amp; Notes</h3>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal staff review notes..."
                className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleUpdateStatus}
                className="rounded-xl bg-[#2463A6] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Status &amp; Notes
              </button>
            </div>

            {selected.status !== 'enrolled' && !activationResult && (
              <form
                onSubmit={handleApproveAndCreate}
                className="space-y-3 border-t border-[#E4EAF1] pt-4"
              >
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#142B4A]">
                  <UserPlus className="h-4 w-4 text-[#21845A]" />
                  Approve Admission &amp; Create Student Account
                </h3>
                <p className="text-xs text-[#667085]">
                  Creates a pending student account with a unique Student Code and a single-use activation link so the student can set their own password.
                </p>
                <div>
                  <label className="block text-xs font-medium text-[#172334]">
                    Student Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={approveEmail}
                    onChange={(e) => setApproveEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="mt-1 w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#172334]">
                    Assign Class Group(s)
                  </label>
                  <div className="mt-1.5 max-h-36 overflow-y-auto space-y-1.5 rounded-xl border border-[#E4EAF1] p-2.5">
                    {classes.map((cg) => (
                      <label key={cg._id} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={selectedClassIds.includes(cg._id)}
                          onChange={(e) =>
                            setSelectedClassIds((prev) =>
                              e.target.checked
                                ? [...prev, cg._id]
                                : prev.filter((id) => id !== cg._id)
                            )
                          }
                        />
                        <span>{cg.name} ({cg.courseId?.title})</span>
                      </label>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#21845A] py-2.5 text-sm font-semibold text-white hover:opacity-95"
                >
                  Approve &amp; Generate Activation Link
                </button>
              </form>
            )}

            {activationResult && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2">
                <p className="text-xs font-bold text-[#21845A]">
                  Single-Use Activation Link Ready
                </p>
                <p className="text-xs text-[#172334]">
                  Student Code: <strong className="font-mono">{activationResult.student.profile.studentCode}</strong>
                </p>
                <div className="rounded-lg bg-white p-2 text-[11px] font-mono break-all border border-emerald-200">
                  {activationResult.activationLink}
                </div>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(activationResult.activationLink)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B4A] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Activation Link
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
