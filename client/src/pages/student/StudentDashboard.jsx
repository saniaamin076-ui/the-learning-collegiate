import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, ExternalLink, FileText, Megaphone, Award } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-[#667085]">Loading your portal...</div>;
  }

  const nextClass = data?.classes?.[0];
  const latestAnnouncement = data?.announcements?.[0];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="rounded-2xl bg-gradient-to-r from-[#142B4A] to-[#2463A6] p-6 text-white shadow-sm">
        <h1 className="text-2xl font-bold">Welcome back, {user?.fullName}</h1>
        <p className="mt-1 text-sm text-blue-100">
          Student Code: <span className="font-mono font-semibold text-[#E7B64A]">{data?.profile?.studentCode || 'Assigned'}</span>
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {/* Next Scheduled Class */}
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2463A6]">
            <Calendar className="h-4 w-4" />
            Next Scheduled Class
          </div>
          {nextClass ? (
            <div className="mt-3">
              <h2 className="text-base font-bold text-[#142B4A]">{nextClass.name}</h2>
              <p className="mt-1 text-xs text-[#667085]">{nextClass.schedule || 'Schedule confirmed by staff'}</p>
              <p className="mt-1 text-xs text-[#172334]">{nextClass.roomOrPlatform}</p>
              {nextClass.meetingLink && (
                <a
                  href={nextClass.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#E7B64A] px-3 py-1.5 text-xs font-bold text-[#142B4A]"
                >
                  Open Class Link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#667085]">No active class group assigned yet.</p>
          )}
        </div>

        {/* Assigned Courses Count */}
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#21845A]">
            <BookOpen className="h-4 w-4" />
            Enrolled Programmes
          </div>
          <p className="mt-3 text-3xl font-bold text-[#142B4A]">{data?.courses?.length || 0}</p>
          <ul className="mt-2 space-y-1 text-xs text-[#667085]">
            {(data?.courses || []).map((c) => (
              <li key={c._id} className="truncate">&bull; {c.title}</li>
            ))}
          </ul>
          <Link
            to="/student/courses"
            className="mt-3 inline-block text-xs font-semibold text-[#2463A6] hover:underline"
          >
            View My Courses &rarr;
          </Link>
        </div>

        {/* Latest Announcement */}
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#142B4A]">
            <Megaphone className="h-4 w-4 text-[#E7B64A]" />
            Latest Class Announcement
          </div>
          {latestAnnouncement ? (
            <div className="mt-3">
              <h3 className="text-sm font-bold text-[#142B4A]">{latestAnnouncement.title}</h3>
              <p className="mt-1 text-xs text-[#667085] line-clamp-3">{latestAnnouncement.body}</p>
              <Link
                to="/student/announcements"
                className="mt-3 inline-block text-xs font-semibold text-[#2463A6] hover:underline"
              >
                All Announcements &rarr;
              </Link>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#667085]">No recent announcements.</p>
          )}
        </div>
      </div>

      {/* Recent Learning Resources & Module Progress */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#142B4A]">
              <FileText className="h-4 w-4 text-[#2463A6]" />
              Recently Added Learning Resources
            </h2>
            <Link to="/student/resources" className="text-xs font-semibold text-[#2463A6]">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.recentResources || []).map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#142B4A] truncate">{r.title}</p>
                  <p className="text-xs text-[#667085]">
                    {r.courseId?.title} &bull; {r.resourceType}
                  </p>
                </div>
                <a
                  href={r.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-lg bg-white border border-[#E4EAF1] px-3 py-1.5 text-xs font-semibold text-[#2463A6] hover:border-[#2463A6]"
                >
                  Open
                </a>
              </div>
            ))}
            {(!data?.recentResources || data.recentResources.length === 0) && (
              <p className="text-sm text-[#667085]">No learning resources assigned yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#142B4A]">
              <Award className="h-4 w-4 text-[#E7B64A]" />
              Module Progress
            </h2>
            <Link to="/student/courses" className="text-xs font-semibold text-[#2463A6]">
              Course Details
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.moduleProgress || []).map((mp) => (
              <div
                key={mp._id}
                className="flex items-center justify-between rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-3.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#142B4A]">
                    Module Status: <span className="capitalize">{mp.status.replace('_', ' ')}</span>
                  </span>
                  {mp.notes && <p className="text-xs text-[#667085] mt-0.5">{mp.notes}</p>}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    mp.assessmentPassed
                      ? 'bg-emerald-100 text-[#21845A]'
                      : 'bg-slate-200 text-[#667085]'
                  }`}
                >
                  {mp.assessmentPassed ? 'Assessment Passed' : 'Pending Assessment'}
                </span>
              </div>
            ))}
            {(!data?.moduleProgress || data.moduleProgress.length === 0) && (
              <p className="text-sm text-[#667085]">
                No structured module progress tracked for your current enrolment.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
