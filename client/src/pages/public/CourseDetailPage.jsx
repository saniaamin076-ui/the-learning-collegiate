import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Layers,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCourse = () => {
    setLoading(true);
    setError('');
    api
      .get(`/courses/${slug}`)
      .then((res) => setCourse(res.course))
      .catch((err) => setError(err.message || 'Course not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourse();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6" aria-busy="true">
        <div className="h-56 animate-pulse rounded-3xl bg-[#142B4A]/15" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-44 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
          <div className="h-44 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="tlc-card p-8 text-center">
          <h1 className="text-xl font-bold text-[#142B4A]">Course Not Found</h1>
          <p className="mt-2 text-sm text-[#667085]">
            {error || 'This programme may be unpublished or unavailable.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" onClick={loadCourse} className="tlc-btn-outline">
              Retry
            </button>
            <Link to="/professional-courses" className="tlc-btn-primary">
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to={course.category === 'academic' ? '/academics' : '/professional-courses'}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2463A6] transition hover:text-[#142B4A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {course.category === 'academic' ? 'Academic Classes' : 'Professional Courses'}
      </Link>

      <div className="mt-5 rounded-3xl bg-gradient-to-br from-[#0E1F36] via-[#142B4A] to-[#2463A6] p-7 text-white shadow-lg sm:p-10">
        <span className="inline-block rounded-full bg-[#E7B64A]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E7B64A] ring-1 ring-[#E7B64A]/30">
          {course.category === 'academic' ? 'Academic Class' : 'Professional Course'}
        </span>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{course.title}</h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-blue-100">
          {course.overview || course.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          {course.duration && (
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 backdrop-blur-xs">
              <Clock className="h-4 w-4 text-[#E7B64A]" />
              {course.duration}
            </span>
          )}
          {course.targetAudience && (
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 backdrop-blur-xs">
              <Users className="h-4 w-4 text-[#E7B64A]" />
              {course.targetAudience}
            </span>
          )}
        </div>

        <div className="mt-8">
          <Link to={`/admissions?course=${course.slug}`} className="tlc-btn-gold px-6 py-3.5">
            Enrol Now / Submit Enquiry
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {course.learningOutcomes?.length > 0 && (
          <div className="tlc-card border-t-4 border-t-[#21845A] p-6 sm:p-7">
            <h2 className="text-lg font-bold text-[#142B4A]">Learning Outcomes</h2>
            <ul className="mt-4 space-y-3">
              {course.learningOutcomes.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#172334]">
                  <CheckCircle2 className="h-4 w-4 text-[#21845A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-6">
          {(course.subjects?.length > 0 || course.studyGroups?.length > 0) && (
            <div className="tlc-card border-t-4 border-t-[#2463A6] p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#142B4A]">Subjects &amp; Study Groups</h2>
              {course.studyGroups?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase text-[#667085]">Study Groups</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {course.studyGroups.map((g) => (
                      <span
                        key={g}
                        className="rounded-lg bg-[#142B4A]/8 px-3 py-1 text-xs font-semibold text-[#142B4A]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {course.subjects?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase text-[#667085]">
                    Core Topics / Subjects
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {course.subjects.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-[#E4EAF1] bg-[#F7F9FC] px-3 py-1 text-xs font-medium text-[#172334]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {course.admissionRequirements?.length > 0 && (
            <div className="tlc-card p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#142B4A]">Admission Requirements</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#667085]">
                {course.admissionRequirements.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {course.showFeeAndSchedule && (course.fee || course.schedule) && (
            <div className="tlc-card p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#142B4A]">Published Schedule &amp; Fee</h2>
              {course.schedule && (
                <p className="mt-2 text-sm text-[#172334]">
                  <strong>Schedule:</strong> {course.schedule}
                </p>
              )}
              {course.fee && (
                <p className="mt-1 text-sm text-[#172334]">
                  <strong>Fee:</strong> {course.fee}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {course.modules?.length > 0 && (
        <div className="tlc-card mt-8 p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#2463A6]" />
            <h2 className="text-xl font-bold text-[#142B4A]">Structured Programme Modules</h2>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {course.modules.map((mod, idx) => (
              <div
                key={mod._id || idx}
                className="rounded-2xl border border-[#E4EAF1] border-t-4 border-t-[#E7B64A] bg-[#F7F9FC] p-5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#2463A6]">
                  <span>MODULE {idx + 1}</span>
                  <span>{mod.duration}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-[#142B4A]">{mod.title}</h3>
                <p className="mt-2 text-sm text-[#667085]">{mod.description}</p>
                {mod.assessments && (
                  <p className="mt-3 text-xs font-medium text-[#142B4A]">
                    Assessment: {mod.assessments}
                  </p>
                )}
              </div>
            ))}
          </div>

          {course.certificateInfo && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-[#172334]">
              <Award className="h-5 w-5 text-[#142B4A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#142B4A]">Certificate Conditions</p>
                <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                  {course.certificateInfo}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {course.faqs?.length > 0 && (
        <div className="tlc-card mt-8 p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#2463A6]" />
            <h2 className="text-xl font-bold text-[#142B4A]">Frequently Asked Questions</h2>
          </div>
          <div className="mt-5 space-y-4">
            {course.faqs.map((faq, idx) => (
              <div key={idx} className="rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-4">
                <h3 className="text-sm font-bold text-[#142B4A]">{faq.question}</h3>
                <p className="mt-1.5 text-sm text-[#667085]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
