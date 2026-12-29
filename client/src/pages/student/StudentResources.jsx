import React, { useEffect, useState } from 'react';
import { FileText, Video, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';

export default function StudentResources() {
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/resources')
      .then((res) => setResources(res.resources || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const visible =
    filter === 'all' ? resources : resources.filter((r) => r.resourceType === filter);

  const iconFor = (type) => {
    if (type === 'video') return <Video className="h-5 w-5 text-[#2463A6]" />;
    if (type === 'link') return <LinkIcon className="h-5 w-5 text-[#21845A]" />;
    return <FileText className="h-5 w-5 text-[#142B4A]" />;
  };

  if (loading) return <div className="text-sm text-[#667085]">Loading learning resources...</div>;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#142B4A]">Learning Resources</h1>
        <div className="flex gap-2">
          {['all', 'document', 'video', 'link'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize ${
                filter === t
                  ? 'bg-[#142B4A] text-white'
                  : 'border border-[#E4EAF1] bg-white text-[#172334]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 text-sm text-[#667085]">
          No learning resources available in this category for your assigned classes.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((r) => (
            <div
              key={r._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E4EAF1] bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#F7F9FC] p-3">{iconFor(r.resourceType)}</div>
                <div>
                  <h2 className="text-base font-bold text-[#142B4A]">{r.title}</h2>
                  {r.description && (
                    <p className="mt-1 text-sm text-[#667085]">{r.description}</p>
                  )}
                  <p className="mt-1.5 text-xs text-[#667085]">
                    {r.courseId?.title}
                    {r.classGroupId?.name ? ` • ${r.classGroupId.name}` : ''}
                  </p>
                </div>
              </div>
              <a
                href={r.resourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#142B4A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2463A6]"
              >
                Access Resource
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
