import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  FileText,
  UserCheck,
  GraduationCap,
  Printer,
  Copy,
  Edit3,
} from 'lucide-react';
import { api } from '../../services/api';
import PageBanner from '../../components/PageBanner';

export default function AdmissionsPage() {
  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get('course') || '';

  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [coursesError, setCoursesError] = useState('');
  const [form, setForm] = useState({
    studentName: '',
    guardianName: '',
    phone: '',
    email: '',
    courseId: '',
    studyGroup: '',
    previousEducation: '',
    message: '',
    privacyConsent: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const loadCourses = () => {
    setLoadingCourses(true);
    setCoursesError('');
    api
      .get('/courses')
      .then((res) => {
        const list = res.courses || [];
        setCourses(list);
        if (initialSlug) {
          const match = list.find((c) => c.slug === initialSlug);
          if (match) {
            setForm((prev) => ({
              ...prev,
              courseId: match._id,
              studyGroup: match.studyGroups?.[0] || '',
            }));
          }
        }
      })
      .catch((err) => setCoursesError(err.message || 'Could not load available courses.'))
      .finally(() => setLoadingCourses(false));
  };

  useEffect(() => {
    loadCourses();
  }, [initialSlug]);

  const selectedCourse = courses.find((c) => c._id === form.courseId);

  const validateClient = () => {
    const errors = {};
    if (!form.studentName.trim() || form.studentName.trim().length < 2) {
      errors.studentName = 'Please enter the student’s full name.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      errors.phone = 'Please enter a valid contact number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!form.courseId) {
      errors.courseId = 'Please select a class or course.';
    }
    if (!form.privacyConsent) {
      errors.privacyConsent = 'Please confirm consent to the privacy notice.';
    }
    return errors;
  };

  const handleReview = (e) => {
    e.preventDefault();
    setServerError('');
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setFieldErrors({});
    setReviewing(true);
  };

  const handleConfirmSubmit = async () => {
    setServerError('');
    setSubmitting(true);
    try {
      const res = await api.post('/admissions', form);
      setReviewing(false);
      setSubmittedResult(res);
    } catch (err) {
      setReviewing(false);
      setServerError(err.message || 'Could not submit your enquiry.');
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = async () => {
    if (!submittedResult?.referenceCode) return;
    try {
      await navigator.clipboard?.writeText(submittedResult.referenceCode);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  if (submittedResult) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="tlc-card border-emerald-200 p-7 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#21845A]">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#142B4A]">
            Admission Enquiry Received
          </h1>
          <p className="mt-2 text-sm text-[#667085]">{submittedResult.message}</p>

          <div className="mt-6 rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC] p-5 text-left text-sm space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 py-1">
              <span className="text-[#667085]">Reference Code</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#142B4A]">
                  {submittedResult.referenceCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D7E0EB] bg-white px-2.5 py-1 text-xs font-semibold text-[#142B4A] hover:border-[#2463A6]"
                >
                  <Copy className="h-3 w-3" />
                  {copiedRef ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#E4EAF1] py-1">
              <span className="text-[#667085]">Student Name</span>
              <span className="font-semibold text-[#172334]">
                {submittedResult.enquiry?.studentName}
              </span>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#E4EAF1] py-1">
              <span className="text-[#667085]">Programme</span>
              <span className="font-semibold text-[#172334]">
                {submittedResult.enquiry?.courseTitleSnapshot}
              </span>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#E4EAF1] py-1">
              <span className="text-[#667085]">Status</span>
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-[#2463A6]">
                New Enquiry (Pending Staff Review)
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#E4EAF1] bg-white p-5 text-left">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
              Next Steps
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#667085]">
              <li>Save or print your reference code ({submittedResult.referenceCode}) for follow-up.</li>
              <li>Admissions staff will review your enquiry and contact you to confirm schedule and eligibility.</li>
              <li>Once approved, you will receive a single-use activation link to set up your Student Portal login.</li>
            </ol>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="tlc-btn-outline"
            >
              <Printer className="h-4 w-4" />
              Print / Save Reference
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedResult(null);
                setForm({
                  studentName: '',
                  guardianName: '',
                  phone: '',
                  email: '',
                  courseId: '',
                  studyGroup: '',
                  previousEducation: '',
                  message: '',
                  privacyConsent: false,
                });
              }}
              className="tlc-btn-outline"
            >
              Submit Another Enquiry
            </button>
            <Link to="/" className="tlc-btn-primary">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        badge="Online Admissions"
        icon={ClipboardCheck}
        title="Admission & Enrolment Enquiry"
        subtitle="Complete the enquiry form below. Submitting an enquiry does not automatically confirm admission or create a login—our staff review each application and issue a secure activation link upon approval."
        maxWidth="max-w-6xl"
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {reviewing ? (
          <div className="tlc-card border-t-4 border-t-[#E7B64A] space-y-6 p-6 sm:p-9 lg:col-span-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2463A6]">
                Pre-Submission Review
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#142B4A]">
                Confirm Your Enquiry Details
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Please verify the information below before submitting your enquiry to our admissions team.
              </p>
            </div>

            {serverError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {serverError}
              </div>
            )}

            <dl className="divide-y divide-[#E4EAF1] rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC] px-5 text-sm">
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-[#667085]">Student Full Name</dt>
                <dd className="font-semibold text-[#142B4A]">{form.studentName}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-[#667085]">Contact Number</dt>
                <dd className="font-semibold text-[#142B4A]">{form.phone}</dd>
              </div>
              {form.email && (
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-[#667085]">Email Address</dt>
                  <dd className="font-medium text-[#172334]">{form.email}</dd>
                </div>
              )}
              {form.guardianName && (
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-[#667085]">Parent / Guardian</dt>
                  <dd className="font-medium text-[#172334]">{form.guardianName}</dd>
                </div>
              )}
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-[#667085]">Selected Programme</dt>
                <dd className="font-semibold text-[#2463A6]">
                  {selectedCourse?.title || 'Selected Course'}
                  {form.studyGroup ? ` (${form.studyGroup})` : ''}
                </dd>
              </div>
              {form.previousEducation && (
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-[#667085]">Previous Education</dt>
                  <dd className="font-medium text-[#172334]">{form.previousEducation}</dd>
                </div>
              )}
              {form.message && (
                <div className="py-3">
                  <dt className="text-[#667085]">Message</dt>
                  <dd className="mt-1 text-[#172334]">{form.message}</dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReviewing(false)}
                disabled={submitting}
                className="tlc-btn-outline"
              >
                <Edit3 className="h-4 w-4" />
                Edit Details
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="tlc-btn-gold px-7 py-3.5 text-sm shadow-sm"
              >
                <ClipboardCheck className="h-4 w-4" />
                {submitting ? 'Submitting Enquiry...' : 'Confirm & Submit Enquiry'}
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleReview}
            noValidate
            className="tlc-card space-y-8 p-6 sm:p-9 lg:col-span-8"
          >
            {serverError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {serverError}
              </div>
            )}

            {coursesError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-[#172334]">
                <span>{coursesError}</span>
                <button
                  type="button"
                  onClick={loadCourses}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1 font-semibold"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Section 1 */}
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E4EAF1] pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#142B4A] text-xs font-bold text-[#E7B64A]">
                  1
                </span>
                <h2 className="text-base font-bold text-[#142B4A]">Student Information</h2>
              </div>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="studentName" className="tlc-label">
                    Student Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    placeholder="e.g. Ayesha Siddiqui"
                    className="tlc-input"
                  />
                  {fieldErrors.studentName && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">
                      {fieldErrors.studentName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="previousEducation" className="tlc-label">
                    Previous Education / Current Class
                  </label>
                  <input
                    id="previousEducation"
                    type="text"
                    value={form.previousEducation}
                    onChange={(e) => setForm({ ...form, previousEducation: e.target.value })}
                    placeholder="e.g. Class 10 Science / BS Student"
                    className="tlc-input"
                  />
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E4EAF1] pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#142B4A] text-xs font-bold text-[#E7B64A]">
                  2
                </span>
                <h2 className="text-base font-bold text-[#142B4A]">
                  Contact &amp; Parent / Guardian Details
                </h2>
              </div>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="tlc-label">
                    Contact Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+92-300-0000000"
                    className="tlc-input"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="tlc-label">
                    Email Address (Recommended)
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="student@example.com"
                    className="tlc-input"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{fieldErrors.email}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="guardianName" className="tlc-label">
                    Parent / Guardian Name (Where Applicable)
                  </label>
                  <input
                    id="guardianName"
                    type="text"
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    placeholder="Required for school classes (Montessori to Class 12)"
                    className="tlc-input"
                  />
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E4EAF1] pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#142B4A] text-xs font-bold text-[#E7B64A]">
                  3
                </span>
                <h2 className="text-base font-bold text-[#142B4A]">Class or Course Selection</h2>
              </div>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div className={selectedCourse?.studyGroups?.length ? '' : 'sm:col-span-2'}>
                  <label htmlFor="courseId" className="tlc-label">
                    Select Programme <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="courseId"
                    disabled={loadingCourses && courses.length === 0}
                    value={form.courseId}
                    onChange={(e) => {
                      const nextCourse = courses.find((c) => c._id === e.target.value);
                      setForm({
                        ...form,
                        courseId: e.target.value,
                        studyGroup: nextCourse?.studyGroups?.[0] || '',
                      });
                    }}
                    className="tlc-input"
                  >
                    <option value="">
                      {loadingCourses && courses.length === 0
                        ? 'Loading available programmes...'
                        : '-- Choose a class or course --'}
                    </option>
                    <optgroup label="Academic Classes">
                      {courses
                        .filter((c) => c.category === 'academic')
                        .map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.title}
                          </option>
                        ))}
                    </optgroup>
                    <optgroup label="Professional & AI Courses">
                      {courses
                        .filter((c) => c.category === 'professional')
                        .map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.title}
                          </option>
                        ))}
                    </optgroup>
                  </select>
                  {fieldErrors.courseId && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">
                      {fieldErrors.courseId}
                    </p>
                  )}
                </div>

                {selectedCourse?.studyGroups?.length > 0 && (
                  <div>
                    <label htmlFor="studyGroup" className="tlc-label">
                      Study Group
                    </label>
                    <select
                      id="studyGroup"
                      value={form.studyGroup}
                      onChange={(e) => setForm({ ...form, studyGroup: e.target.value })}
                      className="tlc-input"
                    >
                      {selectedCourse.studyGroups.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Section 4 */}
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E4EAF1] pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#142B4A] text-xs font-bold text-[#E7B64A]">
                  4
                </span>
                <h2 className="text-base font-bold text-[#142B4A]">
                  Additional Message (Optional)
                </h2>
              </div>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share preferred timing (morning/evening) or any questions for admissions staff..."
                className="tlc-input mt-4"
              />
            </div>

            {/* Consent & Review Trigger */}
            <div className="rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC] p-5 space-y-3.5">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#667085]">
                <ShieldCheck className="h-4 w-4 text-[#21845A] shrink-0 mt-0.5" />
                <span>
                  We collect only the details needed to review your admission enquiry. Never enter passwords or payment card details here.
                </span>
              </div>

              <label className="flex items-start gap-3 text-sm text-[#172334]">
                <input
                  type="checkbox"
                  checked={form.privacyConsent}
                  onChange={(e) => setForm({ ...form, privacyConsent: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-[#D7E0EB] text-[#2463A6] focus:ring-[#2463A6]"
                />
                <span>
                  I consent to The Learning Collegiate storing this information to process my admission enquiry in accordance with the{' '}
                  <Link to="/privacy-policy" className="font-semibold text-[#2463A6] underline">
                    Privacy Policy
                  </Link>
                  . <span className="text-rose-600">*</span>
                </span>
              </label>
              {fieldErrors.privacyConsent && (
                <p className="text-xs font-medium text-rose-600">{fieldErrors.privacyConsent}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
              <p className="text-xs text-[#667085]">
                Fields marked with <span className="text-rose-600 font-semibold">*</span> are required.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="tlc-btn-gold w-full sm:w-auto px-7 py-3.5 text-sm shadow-sm"
              >
                <ClipboardCheck className="h-4 w-4" />
                Submit Admission Enquiry
              </button>
            </div>
          </form>
        )}

        {/* Right Sidebar Info */}
        <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
          <div className="tlc-card p-6 space-y-5">
            <h2 className="text-base font-bold text-[#142B4A]">How Admissions Work</h2>
            <ol className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <div className="rounded-lg bg-[#F7F9FC] p-2 text-[#2463A6] shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-[#142B4A]">1. Review &amp; Submit Enquiry</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#667085]">
                    Verify your details and receive a unique reference code immediately.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="rounded-lg bg-[#F7F9FC] p-2 text-[#2463A6] shrink-0">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-[#142B4A]">2. Staff Guidance &amp; Review</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#667085]">
                    Our coordinators confirm batch schedules, eligibility, and fees with you.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="rounded-lg bg-emerald-50 p-2 text-[#21845A] shrink-0">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-[#142B4A]">3. Student Portal Activation</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#667085]">
                    Once approved, you receive a single-use link to set your own password.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {selectedCourse && (
            <div className="rounded-2xl border border-[#2463A6]/25 bg-[#142B4A] p-6 text-white shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#E7B64A]">
                Selected Programme
              </p>
              <h3 className="mt-1.5 text-lg font-bold">{selectedCourse.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-blue-100">
                {selectedCourse.description}
              </p>
              {selectedCourse.duration && (
                <p className="mt-3 text-xs font-medium text-[#E7B64A]">
                  Duration: {selectedCourse.duration}
                </p>
              )}
            </div>
          )}
        </aside>
      </div>
      </div>
    </div>
  );
}
