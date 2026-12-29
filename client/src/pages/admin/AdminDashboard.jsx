import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, GraduationCap, BookOpen, Users, Clock } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-[#667085]">Loading admin overview...</div>;

  const m = data?.metrics || {};
  const cards = [
    { label: 'New Enquiries', value: m.newEnquiries ?? 0, icon: ClipboardList, to: '/admin/admissions', color: 'text-[#2463A6]' },
    { label: 'Awaiting Review', value: m.pendingAdmissions ?? 0, icon: Clock, to: '/admin/admissions', color: 'text-amber-600' },
    { label: 'Active Students', value: m.activeStudents ?? 0, icon: GraduationCap, to: '/admin/students', color: 'text-[#21845A]' },
    { label: 'Published Courses', value: m.publishedCourses ?? 0, icon: BookOpen, to: '/admin/courses', color: 'text-[#142B4A]' },
    { label: 'Active Classes', value: m.activeClasses ?? 0, icon: Users, to: '/admin/classes', color: 'text-[#2463A6]' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">Admin Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="rounded-2xl border border-[#E4EAF1] bg-white p-5 shadow-sm transition hover:border-[#2463A6]"
            >
              <Icon className={`h-5 w-5 ${c.color}`} />
              <p className="mt-3 text-2xl font-bold text-[#142B4A]">{c.value}</p>
              <p className="mt-1 text-xs font-medium text-[#667085]">{c.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#142B4A]">Recent Enquiries</h2>
            <Link to="/admin/admissions" className="text-xs font-semibold text-[#2463A6]">
              Manage All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.recentEnquiries || []).map((e) => (
              <div
                key={e._id}
                className="flex items-center justify-between rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-3.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#142B4A]">{e.studentName}</p>
                  <p className="text-xs text-[#667085]">
                    {e.courseTitleSnapshot || e.courseId?.title} &bull; {e.referenceCode}
                  </p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize text-[#2463A6] border border-[#E4EAF1]">
                  {e.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#142B4A]">Recent Admin Activity</h2>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-[#2463A6]">
              View Audit Log
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.recentAudits || []).map((log) => (
              <div
                key={log._id}
                className="flex items-center justify-between rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#142B4A]">{log.action}</span>
                  <span className="text-[#667085]"> by {log.actorName}</span>
                </div>
                <span className="text-[#667085]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
