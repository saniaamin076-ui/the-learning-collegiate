import React, { useEffect, useState, useCallback } from 'react';
import { UserPlus, KeyRound, Award, Search } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    guardianName: '',
    enrolledProgrammes: [],
    assignedClassIds: [],
  });
  const [activationInfo, setActivationInfo] = useState('');
  const [progressModal, setProgressModal] = useState(null);

  const loadAll = useCallback(async () => {
    const [sRes, cRes, cgRes] = await Promise.all([
      api.get(`/admin/students?search=${encodeURIComponent(search)}`),
      api.get('/admin/courses'),
      api.get('/admin/classes'),
    ]);
    setStudents(sRes.students || []);
    setCourses(cRes.courses || []);
    setClasses(cgRes.classes || []);
  }, [search]);

  useEffect(() => {
    loadAll().catch(() => { });
  }, [loadAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await api.post('/admin/students', form);
    setActivationInfo(res.activationLink);
    setShowCreate(false);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      guardianName: '',
      enrolledProgrammes: [],
      assignedClassIds: [],
    });
    loadAll();
  };

  const toggleStatus = async (student) => {
    const next = student.status === 'suspended' ? 'active' : 'suspended';
    if (
      next === 'suspended' &&
      !window.confirm(`Suspend student account for ${student.fullName}?`)
    ) {
      return;
    }
    await api.patch(`/admin/students/${student._id}`, { status: next });
    loadAll();
  };

  const issueLink = async (studentId) => {
    const res = await api.post(`/admin/students/${studentId}/activation-link`, {});
    setActivationInfo(res.activationLink);
  };

  const openProgress = async (student) => {
    const res = await api.get(`/admin/students/${student._id}/progress`);
    setProgressModal({ student, ...res });
  };

  const updateModule = async (courseId, moduleId, status, assessmentPassed) => {
    const res = await api.put('/admin/students/progress', {
      studentId: progressModal.student._id,
      courseId,
      moduleId,
      status,
      assessmentPassed,
    });
    const refreshed = await api.get(`/admin/students/${progressModal.student._id}/progress`);
    setProgressModal((prev) => ({
      ...prev,
      ...refreshed,
      eligibleBanner: res.eligibleForCertificate,
    }));
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#142B4A]">Students Management</h1>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#142B4A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2463A6]"
        >
          <UserPlus className="h-4 w-4" />
          Add Student
        </button>
      </div>

      {activationInfo && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
          <p className="font-bold text-[#21845A]">Activation Link Generated (Single-Use):</p>
          <p className="mt-1 font-mono break-all text-[#172334]">{activationInfo}</p>
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-[#142B4A]">Create Pending Student Account</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3.5 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Guardian Name (Optional)"
              value={form.guardianName}
              onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-[#142B4A]">Enrol in Programmes</p>
              <div className="mt-1.5 max-h-32 overflow-y-auto rounded-xl border border-[#E4EAF1] p-2 space-y-1 text-xs">
                {courses.map((c) => (
                  <label key={c._id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.enrolledProgrammes.includes(c._id)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          enrolledProgrammes: e.target.checked
                            ? [...prev.enrolledProgrammes, c._id]
                            : prev.enrolledProgrammes.filter((id) => id !== c._id),
                        }))
                      }
                    />
                    <span>{c.title}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#142B4A]">Assign Class Groups</p>
              <div className="mt-1.5 max-h-32 overflow-y-auto rounded-xl border border-[#E4EAF1] p-2 space-y-1 text-xs">
                {classes.map((cg) => (
                  <label key={cg._id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.assignedClassIds.includes(cg._id)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          assignedClassIds: e.target.checked
                            ? [...prev.assignedClassIds, cg._id]
                            : prev.assignedClassIds.filter((id) => id !== cg._id),
                        }))
                      }
                    />
                    <span>{cg.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#21845A] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Create &amp; Issue Activation Link
          </button>
        </form>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#667085]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students..."
          className="w-full rounded-xl border border-[#E4EAF1] bg-white pl-9 pr-3 py-2 text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E4EAF1] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E4EAF1] bg-[#F7F9FC] text-xs uppercase text-[#667085]">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Programmes / Classes</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4EAF1]">
            {students.map((s) => (
              <tr key={s._id} className="hover:bg-[#F7F9FC]">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#142B4A]">
                  {s.profile?.studentCode || '—'}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#142B4A]">{s.fullName}</p>
                  <p className="text-xs text-[#667085]">{s.email} &bull; {s.phone}</p>
                </td>
                <td className="px-4 py-3 text-xs text-[#667085]">
                  {(s.profile?.enrolledProgrammes || []).map((p) => p.title).join(', ') || 'None'}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${s.status === 'active'
                      ? 'bg-emerald-50 text-[#21845A]'
                      : s.status === 'suspended'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                      }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openProgress(s)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4EAF1] bg-white px-2.5 py-1 text-xs font-semibold text-[#142B4A]"
                    >
                      <Award className="h-3.5 w-3.5" />
                      Modules
                    </button>
                    <button
                      type="button"
                      onClick={() => issueLink(s._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4EAF1] bg-white px-2.5 py-1 text-xs font-semibold text-[#2463A6]"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Activation Link
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStatus(s)}
                      className="rounded-lg border border-[#E4EAF1] bg-white px-2.5 py-1 text-xs font-semibold text-rose-700"
                    >
                      {s.status === 'suspended' ? 'Activate' : 'Suspend'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Module Progress & Certificate Check Modal */}
      {progressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4EAF1] pb-3">
              <h2 className="text-lg font-bold text-[#142B4A]">
                Module Progress — {progressModal.student.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setProgressModal(null)}
                className="rounded-lg border border-[#E4EAF1] px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>
            {(progressModal.profile?.enrolledProgrammes || []).map((course) => (
              <div key={course._id} className="space-y-2 rounded-xl border border-[#E4EAF1] p-4">
                <h3 className="font-bold text-sm text-[#142B4A]">{course.title}</h3>
                {course.modules?.length > 0 ? (
                  course.modules.map((mod) => {
                    const row = (progressModal.progress || []).find(
                      (p) => String(p.moduleId) === String(mod._id)
                    );
                    const status = row?.status || 'not_started';
                    const passed = Boolean(row?.assessmentPassed);
                    return (
                      <div
                        key={mod._id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F7F9FC] p-3 text-xs"
                      >
                        <span className="font-semibold text-[#172334]">{mod.title}</span>
                        <div className="flex items-center gap-2">
                          <select
                            value={status}
                            onChange={(e) =>
                              updateModule(course._id, mod._id, e.target.value, passed)
                            }
                            className="rounded-lg border border-[#E4EAF1] bg-white px-2 py-1"
                          >
                            <option value="not_started">Not Started</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                          <label className="flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={passed}
                              onChange={(e) =>
                                updateModule(course._id, mod._id, status, e.target.checked)
                              }
                            />
                            Assessment Passed
                          </label>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-[#667085]">No module checklist configured for this programme.</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
