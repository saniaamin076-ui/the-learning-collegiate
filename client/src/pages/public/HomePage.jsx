import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  Cpu,
  BookOpen,
  CheckCircle2,
  Calendar,
  Megaphone,
  Award,
  Layers,
  Sparkles,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { api } from '../../services/api';
import FaqAccordion from '../../components/FaqAccordion';

export default function HomePage() {
  const [courses, setCourses] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [homeContent, setHomeContent] = useState({
    heroHeadline: 'Learn Today. Build Your Future.',
    heroSubtext:
      'Academic excellence and future-ready professional skills — from school education to modern computer and AI programmes.',
    whyChooseUs: [
      {
        title: 'Academic & Professional Learning in One Place',
        description:
          'Structured support from Montessori through Classes 11–12 alongside practical English, IT, and AI career programmes.',
      },
      {
        title: 'Structured Course Pathways',
        description:
          'Clear syllabi, Intermediate study groups, and our progressive three-module Agentic AI pathway keep learners focused.',
      },
      {
        title: 'Practical Computer & AI Learning',
        description:
          'Hands-on training in CIT, Python for AI, workflow automation, and supervised agentic engineering.',
      },
      {
        title: 'Dedicated Student Learning Support',
        description:
          'Enrolled students access organised schedules, authorised online class links, and curated learning materials in one portal.',
      },
    ],
  });

  const fetchHomeData = () => {
    setLoadingData(true);
    setLoadError('');
    Promise.all([
      api.get('/courses?featured=true'),
      api.get('/announcements'),
      api.get('/events'),
      api.get('/content/home'),
    ])
      .then(([cRes, aRes, eRes, hRes]) => {
        setCourses(cRes.courses || []);
        setAnnouncements((aRes.announcements || []).slice(0, 3));
        setEvents((eRes.events || []).slice(0, 3));
        if (hRes.content?.data) setHomeContent((prev) => ({ ...prev, ...hRes.content.data }));
      })
      .catch((err) => setLoadError(err.message || 'Unable to load latest institute updates.'))
      .finally(() => setLoadingData(false));
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  const academicCourses = courses.filter((c) => c.category === 'academic');
  const professionalCourses = courses.filter((c) => c.category === 'professional');
  const agenticCourse = courses.find((c) => c.slug === 'agentic-ai');

  const institutePillars = [
    { label: 'Academic Education', value: 'Montessori – Class 12' },
    { label: 'Intermediate Groups', value: 'CS, Medical, Eng & Commerce' },
    { label: 'Agentic AI Pathway', value: '3 Modules • 12 Months' },
    { label: 'Student Access', value: 'Dedicated Learning Portal' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0E1F36] text-white">
        <img
          src="/images/hero-classroom.jpg?v=2"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E1F36]/85 via-[#142B4A]/60 to-[#142B4A]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#E7B64A]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#2463A6]/35 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#E7B64A] backdrop-blur-xs">
              <GraduationCap className="h-4 w-4" />
              Welcome to The Learning Collegiate
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
              {homeContent.heroHeadline}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-blue-100/95 sm:text-lg">
              {homeContent.heroSubtext}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/professional-courses"
                className="tlc-btn-gold px-6 py-3.5 text-sm shadow-md"
              >
                Explore Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/admissions"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Enrol Now
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-5 sm:p-6 backdrop-blur-md shadow-[0_24px_48px_-12px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#E7B64A]">
                  Two Integrated Learning Tracks
                </h2>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-100">
                  Admissions Open
                </span>
              </div>
              <div className="mt-4 space-y-3.5">
                <Link
                  to="/academics"
                  className="group block rounded-2xl border border-white/60 bg-white p-5 text-[#172334] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#2463A6]">
                        School Education
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-[#142B4A] group-hover:text-[#2463A6] transition">
                        Montessori to Classes 11–12
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                        Computer Science, Pre-Medical, Pre-Engineering &amp; Commerce groups
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F7F9FC] p-2.5 text-[#2463A6] shrink-0">
                      <BookOpen className="h-5 w-5" />
                    </div>
                  </div>
                </Link>

                <Link
                  to="/courses/agentic-ai"
                  className="group block rounded-2xl border border-white/60 bg-white p-5 text-[#172334] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#21845A]">
                        Professional &amp; AI Track
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-[#142B4A] group-hover:text-[#2463A6] transition">
                        English, CIT &amp; Agentic AI
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                        Structured 3-module Agentic AI pathway (12 months total)
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-2.5 text-[#142B4A] shrink-0">
                      <Cpu className="h-5 w-5 text-[#D4A135]" />
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Institutional Highlights Strip */}
        <div className="border-t border-white/10 bg-[#0E1F36]/55 backdrop-blur-xs">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {institutePillars.map((item) => (
              <div key={item.label} className="border-l-2 border-[#E7B64A]/70 pl-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-200">
                  {item.label}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — Academic Classes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2463A6]">
              Academic Education
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#142B4A] sm:text-3xl">
              School &amp; Intermediate Classes
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#667085]">
              Structured coaching designed to build conceptual clarity from early years through Intermediate board studies.
            </p>
          </div>
          <Link
            to="/academics"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2463A6] transition hover:text-[#142B4A]"
          >
            View All Academic Classes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadError && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={fetchHomeData}
              className="rounded-lg border border-rose-300 bg-white px-3 py-1 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loadingData && academicCourses.length === 0
            ? [1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-56 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white"
                />
              ))
            : academicCourses.map((course) => (
            <div
              key={course._id}
              className="tlc-card-hover flex flex-col justify-between overflow-hidden border-t-4 border-t-[#2463A6] p-6"
            >
              <div>
                <span className="inline-block rounded-lg bg-[#F7F9FC] px-3 py-1 text-xs font-semibold text-[#2463A6]">
                  Academic Class
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#142B4A]">{course.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                  {course.description}
                </p>
                {course.studyGroups && course.studyGroups.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {course.studyGroups.map((group) => (
                      <span
                        key={group}
                        className="rounded-md border border-[#E4EAF1] bg-[#F7F9FC] px-2.5 py-0.5 text-[11px] font-medium text-[#142B4A]"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <Link
                to={`/courses/${course.slug}`}
                className="mt-6 inline-flex items-center gap-1.5 border-t border-[#E4EAF1] pt-4 text-sm font-semibold text-[#2463A6] transition hover:text-[#142B4A]"
              >
                View Details
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4 — Professional Courses */}
      <section className="border-y border-[#E4EAF1] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#21845A]">
                Career &amp; Technology Skills
              </span>
              <h2 className="mt-2 text-2xl font-bold text-[#142B4A] sm:text-3xl">
                Professional Courses
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#667085]">
                Practical communication, IT productivity, and modern AI engineering programmes guided by instructors.
              </p>
            </div>
            <Link
              to="/professional-courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2463A6] transition hover:text-[#142B4A]"
            >
              Explore All Professional Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {professionalCourses.map((course) => (
              <div
                key={course._id}
                className="tlc-card-hover flex flex-col justify-between overflow-hidden border-t-4 border-t-[#E7B64A] bg-[#F7F9FC] p-6 hover:bg-white"
              >
                <div>
                  <span className="inline-block rounded-lg bg-[#142B4A] px-3 py-1 text-xs font-semibold text-[#E7B64A]">
                    Professional
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#142B4A]">{course.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                    {course.description}
                  </p>
                </div>
                <Link
                  to={`/courses/${course.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 border-t border-[#E4EAF1] pt-4 text-sm font-semibold text-[#2463A6] transition hover:text-[#142B4A]"
                >
                  View Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 — Agentic AI Three-Module Pathway */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#142B4A] to-[#0E1F36] p-7 text-white shadow-[0_20px_45px_-15px_rgba(20,43,74,0.4)] sm:p-12">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E7B64A]/20 px-3.5 py-1 text-xs font-semibold text-[#E7B64A] ring-1 ring-[#E7B64A]/30">
                <Sparkles className="h-3.5 w-3.5" />
                Featured 12-Month Pathway
              </span>
              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                Agentic AI Programme — Three 4-Month Modules
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
                Build practical skills progressively across three structured four-month modules covering AI prompting, Python for AI, n8n workflows, OpenAI &amp; Gemini SDKs, Vibe Coding, and supervised agentic engineering.
              </p>
            </div>
            <Link to="/courses/agentic-ai" className="tlc-btn-gold px-5 py-3">
              View Full Pathway
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(agenticCourse?.modules?.length
              ? agenticCourse.modules
              : [
                  { title: 'Module 1 — Foundations & Applied AI Tools', duration: '4 Months', description: 'Prompt engineering, Python fundamentals, and practical AI workflows.' },
                  { title: 'Module 2 — Automation, SDKs & Guided Building', duration: '4 Months', description: 'Workflow automation with n8n, OpenAI SDK, Gemini SDK, and Vibe Coding.' },
                  { title: 'Module 3 — Agentic Systems & Capstone', duration: '4 Months', description: 'Multi-step agentic architectures, safety boundaries, and capstone evaluation.' },
                ]
            ).map((mod, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-xs transition hover:border-[#E7B64A]/45"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E7B64A]">
                      <Layers className="h-4 w-4" />
                      Step {idx + 1}
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                      {mod.duration || '4 Months'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-white">{mod.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-blue-100">{mod.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#E7B64A]/35 bg-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Award className="h-6 w-6 text-[#E7B64A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Outcome: Agentic AI Engineering Certificate (12-Month Complete Pathway)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-blue-200">
                  Certificate eligibility depends on completing all three required modules and fulfilling the institute&apos;s completion and assessment requirements.
                </p>
              </div>
            </div>
            <Link
              to="/admissions?course=agentic-ai"
              className="shrink-0 rounded-xl border border-[#E7B64A] px-4 py-2.5 text-center text-xs font-bold text-[#E7B64A] transition hover:bg-[#E7B64A] hover:text-[#142B4A]"
            >
              Enquire for Agentic AI
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6 — Why Choose Us */}
      <section className="border-t border-[#E4EAF1] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2463A6]">
              Why The Learning Collegiate
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#142B4A] sm:text-3xl">
              Focused on Clarity, Discipline &amp; Practical Support
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {homeContent.whyChooseUs.map((item, idx) => (
              <div key={idx} className="tlc-card bg-[#F7F9FC] p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#21845A]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#142B4A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#667085]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7 — Announcements & Events */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4EAF1] pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2463A6]">
              Institute Updates
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-[#142B4A] sm:text-3xl">
              Announcements &amp; Upcoming Events
            </h2>
            <p className="mt-1.5 text-sm text-[#667085]">
              Stay informed on admissions dates, programme orientations, and campus sessions.
            </p>
          </div>
          <Link
            to="/announcements"
            className="tlc-btn-outline py-2 px-4 text-xs"
          >
            View All Updates
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* Latest Announcements Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-[#142B4A] px-4 py-3 text-white shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-[#E7B64A]">
                  <Megaphone className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold tracking-wide">Latest Announcements</h3>
              </div>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                {announcements.length} Active
              </span>
            </div>

            {announcements.length === 0 ? (
              <div className="tlc-card p-6 text-sm text-[#667085]">
                No announcements published at this time.
              </div>
            ) : (
              <div className="space-y-4">
                {announcements.map((a) => (
                  <article
                    key={a._id}
                    className="tlc-card-hover border-l-4 border-l-[#2463A6] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-[#2463A6]/10 px-3 py-0.5 font-semibold capitalize text-[#2463A6]">
                        {a.category}
                      </span>
                      <span className="font-medium text-[#667085]">
                        {new Date(a.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h4 className="mt-3 text-base font-bold text-[#142B4A]">{a.title}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">{a.body}</p>
                    <div className="mt-3 pt-2 border-t border-[#E4EAF1]/70">
                      <Link
                        to="/announcements"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2463A6] hover:text-[#142B4A]"
                      >
                        Read Notice <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Events Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-[#2463A6] to-[#142B4A] px-4 py-3 text-white shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E7B64A] text-[#142B4A]">
                  <Calendar className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold tracking-wide">Upcoming Events</h3>
              </div>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                {events.length} Scheduled
              </span>
            </div>

            {events.length === 0 ? (
              <div className="tlc-card p-6 text-sm text-[#667085]">
                No upcoming events scheduled at this time.
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((ev) => {
                  const evDate = new Date(ev.startAt);
                  const month = evDate.toLocaleDateString('en-US', { month: 'short' });
                  const day = evDate.getDate();
                  return (
                    <article
                      key={ev._id}
                      className="tlc-card-hover flex gap-4 border-l-4 border-l-[#E7B64A] p-5"
                    >
                      <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] text-center shadow-2xs">
                        <span className="w-full bg-[#142B4A] py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E7B64A]">
                          {month}
                        </span>
                        <span className="py-1 text-xl font-bold leading-none text-[#142B4A]">
                          {day}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-amber-50 border border-[#E7B64A]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#142B4A]">
                            {ev.category}
                          </span>
                          <span className="text-xs font-medium text-[#667085]">
                            {evDate.toLocaleDateString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <h4 className="mt-2 text-base font-bold text-[#142B4A]">{ev.title}</h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">{ev.body}</p>
                        {ev.location && (
                          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#F7F9FC] px-2.5 py-1 text-xs font-medium text-[#142B4A]">
                            <MapPin className="h-3.5 w-3.5 text-[#2463A6] shrink-0" />
                            <span>{ev.location}</span>
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Approved FAQs Accordion */}
      <FaqAccordion />

      {/* Section 8 — Enrolment CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#2463A6] to-[#142B4A] p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E7B64A]">
              <ShieldCheck className="h-4 w-4" />
              Guided Admissions Process
            </span>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Ready to Start Your Learning Journey?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-base">
              Submit an admission enquiry online. Our admissions staff will guide you through class selection, batch schedules, and enrolment approval.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/admissions" className="tlc-btn-gold px-6 py-3.5">
              Submit Enquiry
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="rounded-xl border border-white/30 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
