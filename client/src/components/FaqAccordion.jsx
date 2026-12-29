import React, { useEffect, useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { api } from '../services/api';

export default function FaqAccordion() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const loadFaqs = () => {
    setLoading(true);
    setError('');
    api
      .get('/content/faqs')
      .then((res) => {
        const list = res.content?.data?.items;
        setItems(Array.isArray(list) ? list : []);
      })
      .catch((err) => setError(err.message || 'Could not load FAQs right now.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  if (!loading && !error && items.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-[#E4EAF1] bg-white">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2463A6]">
            <HelpCircle className="h-4 w-4" />
            Frequently Asked Questions
          </span>
          <h2 className="mt-2 text-2xl font-bold text-[#142B4A] sm:text-3xl">
            Admissions &amp; Programme Answers
          </h2>
          <p className="mt-2 text-sm text-[#667085]">
            Clear answers from our institute-approved admissions guide.
          </p>
        </div>

        {loading ? (
          <div className="mt-8 space-y-3" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-16 animate-pulse rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center text-sm text-rose-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={loadFaqs}
              className="mt-3 rounded-lg border border-rose-300 bg-white px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            {items.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC] transition hover:border-[#2463A6]/40"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-[#142B4A] sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#2463A6] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E4EAF1] bg-white px-5 py-4 text-sm leading-relaxed text-[#667085]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
