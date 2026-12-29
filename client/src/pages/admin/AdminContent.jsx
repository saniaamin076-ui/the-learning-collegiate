import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminContent() {
  const [pages, setPages] = useState([]);
  const [selectedKey, setSelectedKey] = useState('home');
  const [jsonText, setJsonText] = useState('');
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');

  const loadPages = async () => {
    const res = await api.get('/admin/pages');
    const list = (res.pages || []).filter((p) => p.key !== 'assistantSettings');
    setPages(list);
    const active = list.find((p) => p.key === selectedKey) || list[0];
    if (active) {
      setSelectedKey(active.key);
      setJsonText(JSON.stringify(active.data, null, 2));
    }
  };

  useEffect(() => {
    loadPages().catch(() => {});
  }, []);

  const handleSelect = (key) => {
    setSelectedKey(key);
    const found = pages.find((p) => p.key === key);
    if (found) setJsonText(JSON.stringify(found.data, null, 2));
    setSaved('');
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved('');
    setError('');
    try {
      const parsed = JSON.parse(jsonText);
      await api.put(`/admin/pages/${selectedKey}`, { data: parsed });
      setSaved(`Updated "${selectedKey}" content successfully.`);
      loadPages();
    } catch (err) {
      setError(err.message || 'Invalid JSON format.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-[#142B4A]">Website Content Manager</h1>
      <p className="text-sm text-[#667085]">
        Update Home page highlights, About page text, Contact details, Admissions Policies, and FAQs without editing source code.
      </p>

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => handleSelect(p.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize ${
              selectedKey === p.key
                ? 'bg-[#142B4A] text-white'
                : 'border border-[#E4EAF1] bg-white text-[#172334]'
            }`}
          >
            {p.title || p.key}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
      >
        {saved && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-[#21845A]">
            <CheckCircle2 className="h-4 w-4" />
            {saved}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}
        <textarea
          rows={16}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className="w-full rounded-xl border border-[#E4EAF1] bg-[#F7F9FC] p-4 font-mono text-xs focus:border-[#2463A6] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#142B4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2463A6]"
        >
          Save Website Content
        </button>
      </form>
    </div>
  );
}
