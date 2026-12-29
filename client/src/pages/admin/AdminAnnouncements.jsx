import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminAnnouncements() {
    const [announcements, setAnnouncements] = useState([]);
    const [events, setEvents] = useState([]);
    const [annForm, setAnnForm] = useState({
        title: '',
        body: '',
        category: 'general',
        audience: 'public',
        isPublished: true,
    });
    const [evForm, setEvForm] = useState({
        title: '',
        body: '',
        category: 'Institute Event',
        location: 'Main Campus',
        startAt: '',
        isPublished: true,
    });

    const loadAll = async () => {
        const [aRes, eRes] = await Promise.all([
            api.get('/admin/announcements'),
            api.get('/admin/events'),
        ]);
        setAnnouncements(aRes.announcements || []);
        setEvents(eRes.events || []);
    };

    useEffect(() => {
        loadAll();
    }, []);

    const createAnnouncement = async (e) => {
        e.preventDefault();
        await api.post('/admin/announcements', annForm);
        setAnnForm({ title: '', body: '', category: 'general', audience: 'public', isPublished: true });
        loadAll();
    };

    const createEvent = async (e) => {
        e.preventDefault();
        await api.post('/admin/events', evForm);
        setEvForm({
            title: '',
            body: '',
            category: 'Institute Event',
            location: 'Main Campus',
            startAt: '',
            isPublished: true,
        });
        loadAll();
    };

    return (
        <div className="space-y-8 max-w-6xl">
            <h1 className="text-2xl font-bold text-[#142B4A]">Announcements &amp; Events</h1>

            <div className="grid gap-6 lg:grid-cols-2">
                <form
                    onSubmit={createAnnouncement}
                    className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
                >
                    <h2 className="text-base font-bold text-[#142B4A]">Publish Announcement</h2>
                    <input
                        type="text"
                        required
                        placeholder="Announcement Title"
                        value={annForm.title}
                        onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                        className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            value={annForm.category}
                            onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
                        >
                            <option value="general">General</option>
                            <option value="admissions">Admissions</option>
                            <option value="academic">Academic</option>
                            <option value="professional">Professional</option>
                            <option value="class">Class Notice</option>
                        </select>
                        <select
                            value={annForm.audience}
                            onChange={(e) => setAnnForm({ ...annForm, audience: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] bg-white px-3 py-2 text-sm"
                        >
                            <option value="public">Public Website</option>
                            <option value="students">Student Portal</option>
                        </select>
                    </div>
                    <textarea
                        rows={3}
                        required
                        placeholder="Announcement details..."
                        value={annForm.body}
                        onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
                        className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B4A] px-4 py-2 text-sm font-semibold text-white"
                    >
                        <Plus className="h-4 w-4" />
                        Save Announcement
                    </button>
                </form>

                <form
                    onSubmit={createEvent}
                    className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
                >
                    <h2 className="text-base font-bold text-[#142B4A]">Schedule Event</h2>
                    <input
                        type="text"
                        required
                        placeholder="Event Title"
                        value={evForm.title}
                        onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
                        className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="datetime-local"
                            required
                            value={evForm.startAt}
                            onChange={(e) => setEvForm({ ...evForm, startAt: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            placeholder="Location"
                            value={evForm.location}
                            onChange={(e) => setEvForm({ ...evForm, location: e.target.value })}
                            className="rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                        />
                    </div>
                    <textarea
                        rows={3}
                        required
                        placeholder="Event description..."
                        value={evForm.body}
                        onChange={(e) => setEvForm({ ...evForm, body: e.target.value })}
                        className="w-full rounded-xl border border-[#E4EAF1] px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2463A6] px-4 py-2 text-sm font-semibold text-white"
                    >
                        <Plus className="h-4 w-4" />
                        Save Event
                    </button>
                </form>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                    <h3 className="text-sm font-bold uppercase text-[#142B4A]">Announcements</h3>
                    {announcements.map((a) => (
                        <div key={a._id} className="rounded-xl border border-[#E4EAF1] bg-white p-4 flex justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold text-[#2463A6] uppercase">
                                    {a.audience} &bull; {a.category} &bull; {a.isPublished ? 'Published' : 'Hidden'}
                                </p>
                                <p className="font-bold text-sm text-[#142B4A]">{a.title}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={async () => {
                                        await api.put(`/admin/announcements/${a._id}`, {
                                            title: a.title,
                                            body: a.body,
                                            category: a.category,
                                            audience: a.audience,
                                            isPublished: !a.isPublished,
                                        });
                                        loadAll();
                                    }}
                                    className="rounded-lg border border-[#E4EAF1] px-2.5 py-1 text-xs"
                                >
                                    {a.isPublished ? 'Unpublish' : 'Publish'}
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        await api.delete(`/admin/announcements/${a._id}`);
                                        loadAll();
                                    }}
                                    className="rounded-lg border border-[#E4EAF1] p-1.5 text-rose-700"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    <h3 className="text-sm font-bold uppercase text-[#142B4A]">Events</h3>
                    {events.map((ev) => (
                        <div key={ev._id} className="rounded-xl border border-[#E4EAF1] bg-white p-4 flex justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold text-[#2463A6]">
                                    {new Date(ev.startAt).toLocaleString()} &bull; {ev.isPublished ? 'Published' : 'Hidden'}
                                </p>
                                <p className="font-bold text-sm text-[#142B4A]">{ev.title}</p>
                            </div>
                            <button
                                type="button"
                                onClick={async () => {
                                    await api.delete(`/admin/events/${ev._id}`);
                                    loadAll();
                                }}
                                className="rounded-lg border border-[#E4EAF1] p-1.5 text-rose-700 self-start"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

