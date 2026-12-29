import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, ArrowRight, ShieldAlert, Bot } from 'lucide-react';
import { api } from '../services/api';

export default function AdmissionsAssistant() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState({
    enabled: true,
    assistantName: 'Admissions Support Assistant',
    welcomeMessage:
      'Hello! Ask me about academic classes, professional courses, the 3-module Agentic AI pathway, or how to submit an enquiry.',
  });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sessionId] = useState(() => `web-${Math.random().toString(36).slice(2, 10)}`);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get('/assistant/status')
      .then((data) => {
        if (!active) return;
        setStatus(data);
        setMessages([
          {
            role: 'assistant',
            text: data.welcomeMessage,
            actions: [
              { label: 'Explore Courses', to: '/professional-courses' },
              { label: 'Admission Form', to: '/admissions' },
            ],
          },
        ]);
      })
      .catch(() => {
        if (!active) return;
        setMessages([
          {
            role: 'assistant',
            text: status.welcomeMessage,
            actions: [{ label: 'Admission Form', to: '/admissions' }],
          },
        ]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  if (status.enabled === false) {
    return null;
  }

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    if (textToSend === undefined) setInput('');
    setSending(true);

    try {
      const res = await api.post('/assistant/chat', { message: trimmed, sessionId });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          actions: res.suggestedActions || [],
          escalated: res.outcome === 'escalated',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I could not reach the admissions service right now. Please contact institute staff directly via our Contact page.',
          actions: [{ label: 'Contact Staff', to: '/contact' }],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const quickPrompts = [
    'Agentic AI modules',
    'Academic classes',
    'How do I apply?',
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Admissions Support Assistant"
          className="inline-flex items-center gap-2.5 rounded-full bg-[#142B4A] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(20,43,74,0.45)] ring-2 ring-[#E7B64A]/80 transition hover:bg-[#2463A6] focus:outline-none focus:ring-4 focus:ring-[#E7B64A] sm:px-5"
        >
          <MessageCircle className="h-5 w-5 text-[#E7B64A] shrink-0" />
          <span className="hidden sm:inline">Admissions Assistant</span>
          <span className="sm:hidden">Ask Admissions</span>
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="Admissions Support Assistant"
          className="flex h-[min(520px,calc(100dvh-5.5rem))] w-[calc(100vw-2rem)] sm:w-[376px] flex-col overflow-hidden rounded-2xl border border-[#D7E0EB] bg-white shadow-[0_20px_50px_-12px_rgba(20,43,74,0.35)]"
        >
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#142B4A] to-[#1D3E6B] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#E7B64A]">
                <Bot className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">
                  {status.assistantName || 'Admissions Support Assistant'}
                </h3>
                <p className="text-[11px] text-blue-200">Official institute guidance</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-lg p-1.5 text-blue-100 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 border-b border-[#E4EAF1] bg-[#F7F9FC] px-3.5 py-2 text-[11px] text-[#667085]">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#2463A6]" />
            <span>Do not share passwords, OTPs, or payment details.</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.role === 'user'
                      ? 'rounded-br-sm bg-[#2463A6] text-white shadow-xs'
                      : m.escalated
                      ? 'rounded-bl-sm border border-amber-200 bg-amber-50 text-[#172334]'
                      : 'rounded-bl-sm border border-[#E4EAF1] bg-[#F7F9FC] text-[#172334]'
                  }`}
                >
                  {m.text.split('**').map((part, i) =>
                    i % 2 === 1 ? (
                      <strong key={i} className="font-semibold">
                        {part}
                      </strong>
                    ) : (
                      <span key={i}>{part}</span>
                    )
                  )}
                </div>
                {m.actions && m.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.actions.map((act, i) => (
                      <Link
                        key={i}
                        to={act.to}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#2463A6]/30 bg-white px-3 py-1 text-xs font-semibold text-[#2463A6] transition hover:border-[#2463A6] hover:bg-[#F7F9FC]"
                      >
                        {act.label}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="inline-block rounded-xl bg-[#F7F9FC] px-3 py-1.5 text-xs text-[#667085]">
                Checking approved institute records...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[#E4EAF1] bg-[#F7F9FC] px-3.5 py-2">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-full border border-[#D7E0EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#142B4A] transition hover:border-[#2463A6] hover:text-[#2463A6]"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#E4EAF1] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about courses or admissions..."
              className="flex-1 rounded-xl border border-[#D7E0EB] px-3 py-2 text-sm text-[#172334] placeholder:text-[#98A2B3] focus:border-[#2463A6] focus:outline-none focus:ring-2 focus:ring-[#2463A6]/15"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="rounded-xl bg-[#142B4A] p-2.5 text-white transition hover:bg-[#2463A6] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
