import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Target,
  Compass,
  BookOpen,
  Cpu,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../services/api';

export default function AboutPage() {
  const [about, setAbout] = useState({
    headline: 'Guiding Academic Foundations & Future-Ready Technical Skills',
    mission:
      'The Learning Collegiate brings together dependable school-level academic coaching and practical technology training so students grow with clarity, discipline, and confidence.',
    vision:
      'To provide welcoming, well-organised education where school learners and aspiring technology professionals receive structured mentorship and clear learning pathways.',
    pillars: [
      'School coaching from Montessori to Classes 11–12 across Computer Science, Pre-Medical, Pre-Engineering, and Commerce.',
      'Professional skill programmes in English Language, CIT, Computer Courses, and our 12-month Agentic AI pathway.',
      'Dedicated student portal access after verified admission approval.',
    ],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAbout = () => {
    setLoading(true);
    setError('');
    api
      .get('/content/about')
      .then((res) => {
        if (res.content?.data) setAbout((prev) => ({ ...prev, ...res.content.data }));
      })
      .catch((err) => setError(err.message || 'Could not load About page details.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAbout();
  }, []);

  const pillarIcons = [BookOpen, Cpu, ShieldCheck];

  return (
    <div>
      {/* Page Banner */}
      <section className="relative overflow-hidden bg-[#0E1F36] text-white">
        <img
          src="/images/hero-classroom.jpg?v=2"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E1F36]/90 via-[#142B4A]/80 to-[#2463A6]/65"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E7B64A]">
            <GraduationCap className="h-4 w-4" />
            About The Learning Collegiate
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-[42px]">
            {about.headline}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
            One organised educational platform uniting school-level academic coaching and practical technology programmes for students and lifelong learners.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 space-y-10">
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{error}</span>
            <button type="button" onClick={loadAbout} className="tlc-btn-outline py-1.5 text-xs">
              Retry
            </button>
          </div>
        )}

        {/* Mission & Vision */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
            <div className="h-48 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
            <div className="h-48 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="tlc-card-hover border-t-4 border-t-[#142B4A] p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142B4A] text-[#E7B64A]">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2463A6]">
                    Purpose
                  </span>
                  <h2 className="text-xl font-bold text-[#142B4A]">Our Mission</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#667085] sm:text-base">
                {about.mission}
              </p>
            </div>

            <div className="tlc-card-hover border-t-4 border-t-[#E7B64A] p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#D4A135] border border-[#E7B64A]/30">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#21845A]">
                    Direction
                  </span>
                  <h2 className="text-xl font-bold text-[#142B4A]">Our Vision</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#667085] sm:text-base">
                {about.vision}
              </p>
            </div>
          </div>
        )}

        {/* How We Serve Learners */}
        <div className="tlc-card p-7 sm:p-9">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2463A6]">
              Educational Approach
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-[#142B4A]">How We Serve Learners</h2>
            <p className="mt-2 text-sm text-[#667085]">
              Every programme is backed by structured syllabi, supportive staff guidance, and dedicated student learning access.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {(about.pillars || []).map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2463A6] shadow-2xs border border-[#E4EAF1]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-bold text-[#667085]">0{idx + 1}</span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed font-medium text-[#172334]">
                      {pillar}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#21845A]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Institute Standard</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#142B4A] to-[#2463A6] p-7 text-white shadow-md sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold sm:text-2xl">
              Explore Our Academic &amp; Professional Programmes
            </h2>
            <p className="mt-1.5 text-sm text-blue-100">
              Browse available classes and courses or submit an online admission enquiry to speak with our coordinators.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/academics"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Explore Academic Classes
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/admissions" className="tlc-btn-gold px-5 py-3">
              Enrol Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
