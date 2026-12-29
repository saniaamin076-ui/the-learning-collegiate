import React, { useEffect, useState } from 'react';
import { Calendar, Megaphone, MapPin } from 'lucide-react';
import { api } from '../../services/api';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUpdates = () => {
    setLoading(true);
    setError('');
    Promise.all([api.get('/announcements'), api.get('/events')])
      .then(([aRes, eRes]) => {
        setAnnouncements(aRes.announcements || []);
        setEvents(eRes.events || []);
      })
      .catch((err) => setError(err.message || 'Could not load announcements and events.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUpdates();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-wider text-[#2463A6]">
        Institute News
      </span>
      <h1 className="mt-2 text-3xl font-bold text-[#142B4A] sm:text-4xl">
        Announcements &amp; Upcoming Events
      </h1>

      {loading ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-2" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl border border-[#E4EAF1] bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={loadUpdates} className="tlc-btn-outline py-2 text-xs">
            Retry
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#142B4A]">
              <Megaphone className="h-5 w-5 text-[#2463A6]" />
              Announcements
            </h2>
            <div className="mt-4 space-y-4">
              {announcements.map((a) => (
                <article key={a._id} className="tlc-card p-6">
                  <div className="flex items-center justify-between text-xs text-[#667085]">
                    <span className="rounded-full bg-[#F7F9FC] px-3 py-0.5 font-semibold uppercase text-[#2463A6]">
                      {a.category}
                    </span>
                    <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#142B4A]">{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{a.body}</p>
                </article>
              ))}
              {announcements.length === 0 && (
                <div className="tlc-card p-6 text-sm text-[#667085]">
                  No published announcements right now.
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#142B4A]">
              <Calendar className="h-5 w-5 text-[#E7B64A]" />
              Events &amp; Sessions
            </h2>
            <div className="mt-4 space-y-4">
              {events.map((ev) => (
                <article key={ev._id} className="tlc-card p-6">
                  <div className="flex items-center justify-between text-xs text-[#667085]">
                    <span className="rounded-full bg-amber-50 px-3 py-0.5 font-semibold text-[#142B4A]">
                      {ev.category}
                    </span>
                    <span className="font-semibold text-[#2463A6]">
                      {new Date(ev.startAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#142B4A]">{ev.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{ev.body}</p>
                  {ev.location && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#142B4A]">
                      <MapPin className="h-3.5 w-3.5 text-[#2463A6]" />
                      {ev.location}
                    </p>
                  )}
                </article>
              ))}
              {events.length === 0 && (
                <div className="tlc-card p-6 text-sm text-[#667085]">
                  No upcoming events scheduled.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
