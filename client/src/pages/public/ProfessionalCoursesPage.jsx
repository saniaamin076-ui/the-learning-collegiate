import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Sparkles, Search } from 'lucide-react';
import { api } from '../../services/api';
import PageBanner from '../../components/PageBanner';

export default function ProfessionalCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const loadCourses = () => {
    setLoading(true);
    setError('');
    api
      .get('/courses?category=professional')
      .then((res) => setCourses(res.courses || []))
      .catch((err) => setError(err.message || 'Could not load professional courses.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const query = search.trim().toLowerCase();
  const matchesQuery = (c) => {
    if (!query) return true;
    const haystack = [c.title, c.description, ...(c.subjects || [])]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  };

  const coreCourses = courses.filter(
    (c) =>
      c.programmeType !== 'ai_track' &&
      (categoryFilter === 'all' || categoryFilter === 'core') &&
      matchesQuery(c)
  );
  const aiTracks = courses.filter(
    (c) =>
      c.programmeType === 'ai_track' &&
      (categoryFilter === 'all' || categoryFilter === 'ai_track') &&
      matchesQuery(c)
  );

  const nothingFound = !loading && !error && coreCourses.length === 0 && aiTracks.length === 0;

  return (
    <div>
      <PageBanner
        badge="Professional & Technology Education"
        icon={Cpu}
        title="Professional Courses & AI Tracks"
        subtitle="Practical skill development in English Language, CIT, Computer Courses, and our structured 12-month Agentic AI pathway alongside specialised AI & automation topics."
        maxWidth="max-w-7xl"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">

      {/* Search & Category Filters */}
      <div className="tlc-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#667085]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses (e.g. Agentic AI, CIT, Python, n8n)..."
            aria-label="Search professional courses"
            className="w-full rounded-xl border border-[#D7E0EB] bg-[#F7F9FC] py-2 pl-10 pr-4 text-sm text-[#172334] placeholder:text-[#98A2B3] focus:border-[#2463A6] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2463A6]/15"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter professional courses">
          {[
            { key: 'all', label: 'All Courses' },
            { key: 'core', label: 'Core Programmes' },
            { key: 'ai_track', label: 'AI & Tech Tracks' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setCategoryFilter(tab.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                categoryFilter === tab.key
                  ? 'bg-[#142B4A] text-white shadow-xs'
                  : 'border border-[#D7E0EB] bg-white text-[#172334] hover:border-[#2463A6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={loadCourses} className="tlc-btn-outline py-2 text-xs">
            Retry
          </button>
        </div>
      ) : nothingFound ? (
        <div className="tlc-card mt-8 p-8 text-center">
          <p className="text-sm font-medium text-[#142B4A]">
            No professional courses match your search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('all');
            }}
            className="tlc-btn-outline mt-4 text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {coreCourses.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-bold text-[#142B4A]">
                Core Professional Programmes
              </h2>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {coreCourses.map((course) => (
                  <div
                    key={course._id}
                    className="tlc-card-hover flex flex-col justify-between overflow-hidden border-t-4 border-t-[#E7B64A] p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B4A] px-3 py-1 text-xs font-semibold text-[#E7B64A]">
                          <Cpu className="h-3.5 w-3.5" />
                          Professional Course
                        </span>
                        {course.duration && (
                          <span className="text-xs font-medium text-[#667085]">
                            {course.duration}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 text-xl font-bold text-[#142B4A]">{course.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E4EAF1] pt-5">
                      <Link to={`/courses/${course.slug}`} className="tlc-btn-primary px-4 py-2.5">
                        View Details
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/admissions?course=${course.slug}`}
                        className="tlc-btn-gold px-4 py-2.5"
                      >
                        Enrol Now
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {aiTracks.length > 0 && (
            <div className="mt-12">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#2463A6]" />
                <h2 className="text-xl font-bold text-[#142B4A]">
                  Specialised AI &amp; Automation Topics / Workshops
                </h2>
              </div>
              <p className="mt-2 text-sm text-[#667085]">
                Offered as focused standalone tracks, short workshops, or integrated modules within our Agentic AI pathway.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {aiTracks.map((track) => (
                  <div
                    key={track._id}
                    className="tlc-card-hover flex flex-col justify-between border-t-4 border-t-[#2463A6] p-6"
                  >
                    <div>
                      <span className="rounded-md bg-[#F7F9FC] px-2.5 py-1 text-[11px] font-semibold text-[#2463A6]">
                        AI &amp; Tech Track
                      </span>
                      <h3 className="mt-3 text-base font-bold text-[#142B4A]">{track.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                        {track.description}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E4EAF1] pt-4">
                      <Link
                        to={`/courses/${track.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2463A6] transition hover:text-[#142B4A]"
                      >
                        View Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to={`/admissions?course=${track.slug}`}
                        className="text-xs font-bold text-[#142B4A] transition hover:text-[#2463A6]"
                      >
                        Enquire &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}
