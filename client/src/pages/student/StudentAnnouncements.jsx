import React, { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { api } from '../../services/api';

export default function StudentAnnouncements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/announcements')
      .then((res) => setItems(res.announcements || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-[#667085]">Loading announcements...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">Class Announcements</h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 text-sm text-[#667085]">
          No announcements for your classes right now.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <div key={a._id} className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2463A6]">
                  <Megaphone className="h-3.5 w-3.5" />
                  {a.classGroupId?.name || a.courseId?.title || 'Student Notice'}
                </span>
                <span>{new Date(a.createdAt).toLocaleDateString()}</span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-[#142B4A]">{a.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">{a.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
