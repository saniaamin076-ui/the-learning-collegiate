import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminClasses() {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    courseId: '',
    schedule: '',
    roomOrPlatform: '',
    meetingLink: '',
    studentIds: [],
  });

  const loadAll = async () => {
    const [cgRes, cRes, sRes] = await Promise.all([
      api.get('/admin/classes'),
      api.get('/admin/courses'),
      api.get('/admin/students'),
    ]);
    setClasses(cgRes.classes || []);
    setCourses(cRes.courses || []);
    setStudents(sRes.students || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/classes', form);
    setShowForm(false);
    setForm({
      name: '',
      courseId: '',
      schedule: '',
      roomOrPlatform: '',
      meetingLink: '',
      studentIds: [],
    });
    loadAll();
  };

  const handleDelete = async (cg) => {
    if (!window.confirm(`Delete class group "${cg.name}"?`)) return;
    await api.delete(`/admin/classes/${cg._id}`);
    loadAll();
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#142B4A]">Class Groups &amp; Schedules</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#142B4A] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          New Class Group
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Class Group Name (e.g. Agentic AI Cohort B)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
            <select
              required
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
            >
              <option value="">Select Course / Class</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Schedule (e.g. Mon & Wed 6:00 PM)"
              value={form.schedule}
              onChange={(e) => setForm({ ...form, schedule: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Room / Platform"
              value={form.roomOrPlatform}
              onChange={(e) => setForm({ ...form, roomOrPlatform: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
            <input
              type="url"
              placeholder="Online Class Link (https://...)"
              value={form.meetingLink}
              onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
              className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm sm:col-span-2"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#142B4A]">Assign Students</p>
            <div className="mt-1.5 max-h-32 overflow-y-auto rounded-xl border border-[#E4EAF1] p-2 space-y-1 text-xs">
              {students.map((s) => (
                <label key={s._id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.studentIds.includes(s._id)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        studentIds: e.target.checked
                          ? [...prev.studentIds, s._id]
                          : prev.studentIds.filter((id) => id !== s._id),
                      }))
                    }
                  />
                  <span>{s.fullName} ({s.profile?.studentCode || s.email})</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#21845A] px-5 py-2 text-sm font-semibold text-white"
          >
            Create Class Group
          </button>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {classes.map((cg) => (
          <div key={cg._id} className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-[#2463A6]">{cg.courseId?.title}</span>
                <h2 className="text-lg font-bold text-[#142B4A]">{cg.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(cg)}
                className="rounded-lg border border-[#E4EAF1] p-1.5 text-rose-700 hover:bg-rose-50"
                aria-label="Delete class"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-1 text-xs text-[#667085]">
              <p><strong>Schedule:</strong> {cg.schedule || 'TBA'}</p>
              <p><strong>Room / Platform:</strong> {cg.roomOrPlatform || 'TBA'}</p>
              <p><strong>Assigned Students:</strong> {cg.studentIds?.length || 0}</p>
              {cg.meetingLink && (
                <p className="truncate">
                  <strong>Meeting Link:</strong> {cg.meetingLink}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
