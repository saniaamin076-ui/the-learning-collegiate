import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import { api } from '../../services/api';

const EMPTY_FORM = {
    title: '',
    slug: '',
    category: 'professional',
    programmeType: 'professional_course',
    description: '',
    overview: '',
    targetAudience: '',
    duration: '',
    schedule: '',
    fee: '',
    showFeeAndSchedule: false,
    subjectsText: '',
    studyGroupsText: '',
    certificateInfo: '',
    isFeatured: false,
    isPublished: true,
};

export default function AdminCourses() {
    const [courses, setCourses] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState('');

    const loadCourses = () => {
        api.get('/admin/courses').then((res) => setCourses(res.courses || []));
    };

    useEffect(() => {
        loadCourses();
    }, []);

    const startEdit = (c) => {
        setEditingId(c._id);
        setForm({
            title: c.title,
            slug: c.slug,
            category: c.category,
            programmeType: c.programmeType || 'professional_course',
            description: c.description,
            overview: c.overview || '',
            targetAudience: c.targetAudience || '',
            duration: c.duration || '',
            schedule: c.schedule || '',
            fee: c.fee || '',
            showFeeAndSchedule: Boolean(c.showFeeAndSchedule),
            subjectsText: (c.subjects || []).join(', '),
            studyGroupsText: (c.studyGroups || []).join(', '),
            certificateInfo: c.certificateInfo || '',
            isFeatured: Boolean(c.isFeatured),
            isPublished: Boolean(c.isPublished),
            existingModules: c.modules || [],
            existingFaqs: c.faqs || [],
            existingOutcomes: c.learningOutcomes || [],
            existingReqs: c.admissionRequirements || [],
        });
        setShowForm(true);
        setError('');
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        const payload = {
            title: form.title,
            slug: form.slug,
            category: form.category,
            programmeType: form.programmeType,
            description: form.description,
            overview: form.overview,
            targetAudience: form.targetAudience,
            duration: form.duration,
            schedule: form.schedule,
            fee: form.fee,
            showFeeAndSchedule: form.showFeeAndSchedule,
            subjects: form.subjectsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            studyGroups: form.studyGroupsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            certificateInfo: form.certificateInfo,
            isFeatured: form.isFeatured,
            isPublished: form.isPublished,
            modules: form.existingModules || [],
            faqs: form.existingFaqs || [],
            learningOutcomes: form.existingOutcomes || [],
            admissionRequirements: form.existingReqs || [],
        };
        try {
            if (editingId) {
                await api.put(`/admin/courses/${editingId}`, payload);
            } else {
                await api.post('/admin/courses', payload);
            }
            setShowForm(false);
            setEditingId(null);
            setForm(EMPTY_FORM);
            loadCourses();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (c) => {
        if (!window.confirm(`Delete course "${c.title}"?`)) return;
        await api.delete(`/admin/courses/${c._id}`);
        loadCourses();
    };

    return (
        <div className="space-y-6 max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#142B4A]">Courses &amp; Classes</h1>
                <button
                    type="button"
                    onClick={() => {
                        setEditingId(null);
                        setForm(EMPTY_FORM);
                        setShowForm((v) => !v);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#142B4A] px-4 py-2.5 text-sm font-semibold text-white"
                >
                    <Plus className="h-4 w-4" />
                    New Course / Class
                </button>
            </div>

            {showForm && (
                <form
                    onSubmit={handleSave}
                    className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
                >
                    <h2 className="text-base font-bold text-[#142B4A]">
                        {editingId ? 'Edit Course' : 'Create Course'}
                    </h2>
                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                            {error}
                        </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-3">
                        <input
                            type="text"
                            required
                            placeholder="Title"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            required
                            placeholder="slug-name"
                            value={form.slug}
                            onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm font-mono"
                        />
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
                        >
                            <option value="academic">Academic</option>
                            <option value="professional">Professional</option>
                        </select>
                    </div>
                    <textarea
                        rows={2}
                        required
                        placeholder="Short public description"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                    />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <input
                            type="text"
                            placeholder="Duration (e.g. 6 Months)"
                            value={form.duration}
                            onChange={(e) => setForm({ ...form, duration: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            placeholder="Schedule (optional)"
                            value={form.schedule}
                            onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            placeholder="Fee (optional)"
                            value={form.fee}
                            onChange={(e) => setForm({ ...form, fee: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <input
                            type="text"
                            placeholder="Subjects (comma-separated)"
                            value={form.subjectsText}
                            onChange={(e) => setForm({ ...form, subjectsText: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            placeholder="Study Groups (comma-separated)"
                            value={form.studyGroupsText}
                            onChange={(e) => setForm({ ...form, studyGroupsText: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="flex flex-wrap gap-6 text-sm">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.isPublished}
                                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                            />
                            Published publicly
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.isFeatured}
                                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                            />
                            Featured on Home page
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.showFeeAndSchedule}
                                onChange={(e) => setForm({ ...form, showFeeAndSchedule: e.target.checked })}
                            />
                            Display fee &amp; schedule publicly
                        </label>
                    </div>
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className="rounded-xl bg-[#21845A] px-5 py-2 text-sm font-semibold text-white"
                        >
                            Save Course
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="rounded-xl border border-[#E4EAF1] px-4 py-2 text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="overflow-x-auto rounded-2xl border border-[#E4EAF1] bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E4EAF1] bg-[#F7F9FC] text-xs uppercase text-[#667085]">
                        <tr>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Duration</th>
                            <th className="px-4 py-3">Visibility</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4EAF1]">
                        {courses.map((c) => (
                            <tr key={c._id} className="hover:bg-[#F7F9FC]">
                                <td className="px-4 py-3">
                                    <p className="font-semibold text-[#142B4A]">{c.title}</p>
                                    <p className="font-mono text-xs text-[#667085]">/{c.slug}</p>
                                </td>
                                <td className="px-4 py-3 capitalize">{c.category}</td>
                                <td className="px-4 py-3 text-xs text-[#667085]">{c.duration || '—'}</td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.isPublished
                                                ? 'bg-emerald-50 text-[#21845A]'
                                                : 'bg-slate-100 text-[#667085]'
                                            }`}
                                    >
                                        {c.isPublished ? 'Published' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(c)}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4EAF1] px-2.5 py-1 text-xs font-semibold"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(c)}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4EAF1] px-2.5 py-1 text-xs font-semibold text-rose-700"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

