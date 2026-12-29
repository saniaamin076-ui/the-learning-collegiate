import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';

export default function LegalPage({ type }) {
  const [policies, setPolicies] = useState(null);

  useEffect(() => {
    api
      .get('/content/policies')
      .then((res) => setPolicies(res.content?.data || {}))
      .catch(() => {});
  }, []);

  const isPrivacy = type === 'privacy';

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#E4EAF1] bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold text-[#142B4A]">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#667085]">
          {isPrivacy ? (
            <>
              <p>
                {policies?.privacySummary ||
                  'The Learning Collegiate collects only the student, parent/guardian, and contact details needed to review admission enquiries and manage enrolled student access.'}
              </p>
              <p>
                Student names, contact numbers, class lists, and assessment records are never displayed on public pages. Portal access is strictly scoped to each authenticated student’s assigned classes and courses.
              </p>
            </>
          ) : (
            <>
              <p>
                {policies?.admissionsPolicy ||
                  'Submitting an online admission enquiry initiates a staff review and does not guarantee seat placement or immediate enrolment.'}
              </p>
              <p>
                {policies?.certificatePolicy ||
                  'Programme certificates, including the Agentic AI Engineering Certificate, are awarded only after completing all required modules and meeting the institute’s assessment and completion requirements.'}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
