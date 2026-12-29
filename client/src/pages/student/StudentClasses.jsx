import React, { useEffect, useState } from 'react';
import { ExternalLink, Users, Calendar } from 'lucide-react';
import { api } from '../../services/api';

export default function StudentClasses() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/classes')
      .then((res) => setClasses(res.classes || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-[#667085]">Loading assigned classes...</div>;

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">My Classes &amp; Schedule</h1>

      {classes.length === 0 ? (
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 text-sm text-[#667085]">
          No class groups assigned yet.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {classes.map((cg) => (
            <div
              key={cg._id}
              className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F9FC] px-3 py-1 text-xs font-semibold text-[#2463A6]">
                    <Users className="h-3.5 w-3.5" />
                    {cg.courseId?.title || 'Class Group'}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#21845A]">
                    Active
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-[#142B4A]">{cg.name}</h2>
                <div className="mt-3 space-y-1.5 text-sm text-[#667085]">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#2463A6]" />
                    <span>{cg.schedule || 'Schedule TBA'}</span>
                  </p>
                  {cg.roomOrPlatform && <p>Room / Platform: {cg.roomOrPlatform}</p>}
                  {cg.teacherIds?.length > 0 && (
                    <p>
                      Instructor(s): {cg.teacherIds.map((t) => t.fullName).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {cg.meetingLink && (
                <a
                  href={cg.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#142B4A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2463A6]"
                >
                  Join Authorised Online Class
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
