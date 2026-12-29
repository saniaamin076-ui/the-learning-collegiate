import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../../services/api';

export default function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/courses')
      .then((res) => setCourses(res.courses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-[#667085]">Loading your courses...</div>;

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">My Assigned Courses</h1>

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 text-sm text-[#667085]">
          No courses assigned yet. Contact institute administration if you believe this is an error.
        </div>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => (
            <div
              key={course._id}
              className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-[#2463A6]">
                    {course.category}
                  </span>
                  <h2 className="text-xl font-bold text-[#142B4A]">{course.title}</h2>
                </div>
                {course.duration && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F9FC] px-3 py-1 text-xs font-medium text-[#142B4A]">
                    <Clock className="h-3.5 w-3.5" />
                    {course.duration}
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-[#667085]">{course.description}</p>

              {course.modules?.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-[#142B4A]">Module Progress</h3>
                  <div className="mt-3 grid gap-4 md:grid-cols-3">
                    {course.modules.map((mod, idx) => {
                      const status = mod.progress?.status || 'not_started';
                      const passed = mod.progress?.assessmentPassed;
                      return (
                        <div
                          key={mod._id || idx}
                          className="rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-4"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#2463A6]">Module {idx + 1}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-semibold capitalize ${
                                status === 'completed'
                                  ? 'bg-emerald-100 text-[#21845A]'
                                  : status === 'in_progress'
                                  ? 'bg-blue-100 text-[#2463A6]'
                                  : 'bg-slate-200 text-[#667085]'
                              }`}
                            >
                              {status.replace('_', ' ')}
                            </span>
                          </div>
                          <h4 className="mt-2 text-sm font-bold text-[#142B4A]">{mod.title}</h4>
                          <p className="mt-1 text-xs text-[#667085]">{mod.duration}</p>
                          {passed && (
                            <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#21845A]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Assessment Approved
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {course.certificateInfo && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-[#172334]">
                      <Award className="h-4 w-4 text-[#142B4A] shrink-0 mt-0.5" />
                      <span>{course.certificateInfo}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
