import React, { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import PageBanner from '../../components/PageBanner';

export default function ContactPage() {
  const [info, setInfo] = useState({
    address: 'Main Campus — Details confirmed by Administration',
    phone: '+92-300-0000100',
    email: 'admissions@learningcollegiate.edu.pk',
    officeHours: 'Monday – Saturday, 9:00 AM – 7:00 PM',
  });
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    api
      .get('/content/contact')
      .then((res) => {
        if (res.content?.data) setInfo((prev) => ({ ...prev, ...res.content.data }));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/contact', form);
      setSuccess(res);
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message || 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        badge="Get in Touch"
        icon={Mail}
        title="Contact The Learning Collegiate"
        subtitle="Reach out to our admissions desk for class timings, campus visits, or programme guidance."
        maxWidth="max-w-6xl"
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="tlc-card p-6 sm:p-7 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-[#F7F9FC] p-2.5 text-[#2463A6] shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#142B4A]">Campus Address</h2>
                <p className="mt-1 text-sm text-[#667085]">{info.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-[#F7F9FC] p-2.5 text-[#2463A6] shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#142B4A]">Phone</h2>
                <p className="mt-1 text-sm text-[#667085]">{info.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-[#F7F9FC] p-2.5 text-[#2463A6] shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#142B4A]">Email</h2>
                <p className="mt-1 text-sm text-[#667085]">{info.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-[#F7F9FC] p-2.5 text-[#2463A6] shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#142B4A]">Office Hours</h2>
                <p className="mt-1 text-sm text-[#667085]">{info.officeHours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="tlc-card p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#142B4A]">Send Us a Message</h2>

            {success ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                <div className="flex items-center gap-2 text-[#21845A] font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Message Received (Ref: {success.referenceCode})
                </div>
                <p className="mt-2 text-sm text-[#172334]">{success.message}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="tlc-label">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="tlc-input"
                    />
                  </div>
                  <div>
                    <label className="tlc-label">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="tlc-input"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="tlc-label">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="tlc-input"
                    />
                  </div>
                  <div>
                    <label className="tlc-label">Subject</label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="General Enquiry"
                      className="tlc-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="tlc-label">Message *</label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="tlc-input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tlc-btn-primary px-6 py-3"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
