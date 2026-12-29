import React, { useEffect, useState } from 'react';
import { Upload, Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    resourceType: 'document',
    resourceUrl: '',
    fileName: '',
    courseId: '',
    classGroupId: '',
    visibility: 'enrolled_students',
  });
  const [uploading, setUploading] = useState(false);

  const loadAll = async () => {
    const [rRes, cRes, cgRes] = await Promise.all([
      api.get('/admin/resources'),
      api.get('/admin/courses'),
      api.get('/admin/classes'),
    ]);
    setResources(rRes.resources || []);
    setCourses(cRes.courses || []);
    setClasses(cgRes.classes || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.upload('/admin/upload', fd);
      setForm((prev) => ({
        ...prev,
        resourceUrl: res.fileUrl,
        fileName: res.fileName,
      }));
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/resources', form);
    setForm({
      title: '',
      description: '',
      resourceType: 'document',
      resourceUrl: '',
      fileName: '',
      courseId: '',
      classGroupId: '',
      visibility: 'enrolled_students',
    });
    loadAll();
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">Learning Resources</h1>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="text-base font-bold text-[#142B4A]">Add Learning Material</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Resource Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
          />
          <select
            value={form.resourceType}
            onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
          >
            <option value="document">Document / PDF</option>
            <option value="video">Video Recording</option>
            <option value="link">Reference Link</option>
          </select>
          <select
            required
            value={form.courseId}
            onChange={(e) => setForm({ ...form, courseId: e.target.value })}
            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
          >
            <option value="">Select Course / Class *</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            value={form.classGroupId}
            onChange={(e) => setForm({ ...form, classGroupId: e.target.value })}
            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
          >
            <option value="">All Enrolled Students in Course</option>
            {classes.map((cg) => (
              <option key={cg._id} value={cg._id}>
                Class: {cg.name}
              </option>
            ))}
          </select>
          <select
            value={form.visibility}
            onChange={(e) => setForm({ ...form, visibility: e.target.value })}
            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
          >
            <option value="enrolled_students">Enrolled Students (Course)</option>
            <option value="class_only">Specific Class Group Only</option>
            <option value="admin_only">Admin Only (Hidden)</option>
          </select>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] px-3.5 py-2 text-xs font-semibold text-[#142B4A]">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload File'}
              <input type="file" onChange={handleFileUpload} className="hidden" />
            </label>
            <input
              type="text"
              required
              placeholder="Or paste resource URL"
              value={form.resourceUrl}
              onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })}
              className="flex-1 rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <textarea
          rows={2}
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#142B4A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Publish Resource
        </button>
      </form>

      <div className="space-y-3">
        {resources.map((r) => (
          <div
            key={r._id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-[#E4EAF1] bg-white p-4 shadow-sm"
          >
            <div>
              <h3 className="text-sm font-bold text-[#142B4A]">{r.title}</h3>
              <p className="text-xs text-[#667085]">
                {r.courseId?.title} {r.classGroupId?.name ? `• ${r.classGroupId.name}` : ''} &bull;{' '}
                {r.resourceType} &bull; {r.visibility}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.delete(`/admin/resources/${r._id}`);
                loadAll();
              }}
              className="rounded-lg border border-[#E4EAF1] p-2 text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
