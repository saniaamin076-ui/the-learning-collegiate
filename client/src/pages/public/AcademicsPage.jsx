import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { api } from '../../services/api';
import PageBanner from '../../components/PageBanner';

export default function AcademicsPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');

  const loadCourses = () => {
    setLoading(true);
    setError('');
    api
      .get('/courses?category=academic')
      .then((res) => setCourses(res.courses || []))
      .catch((err) => setError(err.message || 'Could not load academic classes.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const query = search.trim().toLowerCase();
  const filteredCourses = courses.filter((c) => {
    const matchesGroup =
      groupFilter === 'all' ||
      (groupFilter === 'study_groups' && (c.studyGroups?.length || 0) > 0) ||
      (groupFilter === 'foundation' && (c.studyGroups?.length || 0) === 0);

    if (!matchesGroup) return false;
    if (!query) return true;

    const haystack = [
      c.title,
      c.description,
      ...(c.subjects || []),
      ...(c.studyGroups || []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  return (
    <div>
      <PageBanner
        badge="Academic Education"
        icon={BookOpen}
        title="School & Intermediate Academic Classes"
        subtitle="Structured academic coaching from Montessori through Classes 11–12, including Computer Science, Pre-Medical, Pre-Engineering, and Commerce study groups."
        maxWidth="max-w-7xl"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">

      {/* Search & Filter */}
      <div className="tlc-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#667085]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search classes, subjects, or study groups..."
            aria-label="Search academic classes"
            className="w-full rounded-xl border border-[#D7E0EB] bg-[#F7F9FC] py-2 pl-10 pr-4 text-sm text-[#172334] placeholder:text-[#98A2B3] focus:border-[#2463A6] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2463A6]/15"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter academic classes">
          {[
            { key: 'all', label: 'All Classes' },
            { key: 'foundation', label: 'Montessori – Class 8' },
            { key: 'study_groups', label: 'Classes 9–12 Study Groups' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setGroupFilter(tab.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                groupFilter === tab.key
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
            <div key={n} className="h-64 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={loadCourses} className="tlc-btn-outline py-2 text-xs">
            Retry
          </button>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="tlc-card mt-8 p-8 text-center">
          <p className="text-sm font-medium text-[#142B4A]">
            No academic classes match your search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setGroupFilter('all');
            }}
            className="tlc-btn-outline mt-4 text-xs"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filteredCourses.map((course) => (
            <div
              key={course._id}
              className="tlc-card-hover flex flex-col justify-between overflow-hidden border-t-4 border-t-[#2463A6] p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F9FC] px-3 py-1 text-xs font-semibold text-[#2463A6]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Academic Class
                  </span>
                  {course.duration && (
                    <span className="text-xs font-medium text-[#667085]">{course.duration}</span>
                  )}
                </div>

                <h2 className="mt-4 text-xl font-bold text-[#142B4A]">{course.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                  {course.description}
                </p>

                {course.studyGroups?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#142B4A]">
                      Study Groups
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {course.studyGroups.map((group) => (
                        <span
                          key={group}
                          className="rounded-lg border border-[#E4EAF1] bg-[#F7F9FC] px-3 py-1 text-xs font-medium text-[#142B4A]"
                        >
                          {group}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {course.subjects?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                      Key Subjects
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#172334]">
                      {course.subjects.join(' • ')}
                    </p>
                  </div>
                )}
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
                  Enquire / Enrol
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
