const Course = require('../models/Course');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const PageContent = require('../models/PageContent');
const AssistantInteraction = require('../models/AssistantInteraction');

const ESCALATION_PATTERNS = [
  { pattern: /\b(complaint|complain|unhappy|rude|refund|dispute|argue|harass|safety|safeguarding|abuse|bully)\b/i, reason: 'complaint_or_safeguarding' },
  { pattern: /\b(password|otp|one-time|pin|credit card|debit card|cvv|bank account|cnic|passport)\b/i, reason: 'sensitive_credentials_or_payment' },
  { pattern: /\b(student record|grades|marks|attendance of|private record|someone else|another student|parent phone)\b/i, reason: 'private_student_record' },
  { pattern: /\b(discount|scholarship|waiver|exception|special permission|guarantee|job guarantee)\b/i, reason: 'policy_exception_or_guarantee' },
  { pattern: /\b(approve my admission|create my account|reset my password right now|issue certificate|change fee)\b/i, reason: 'unauthorized_action_request' },
];

async function getApprovedKnowledge() {
  const [courses, announcements, events, pages] = await Promise.all([
    Course.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Announcement.find({ isPublished: true, audience: 'public' }).sort({ createdAt: -1 }).limit(5).lean(),
    Event.find({ isPublished: true, startAt: { $gte: new Date() } }).sort({ startAt: 1 }).limit(5).lean(),
    PageContent.find({ key: { $in: ['contact', 'policies', 'faqs', 'assistantSettings'] } }).lean(),
  ]);

  const pageMap = Object.fromEntries(pages.map((p) => [p.key, p.data]));
  return {
    courses,
    announcements,
    events,
    contact: pageMap.contact || {},
    policies: pageMap.policies || {},
    faqs: pageMap.faqs?.items || [],
    settings: pageMap.assistantSettings || { enabled: true },
  };
}

function formatContactRoute(contact) {
  const phone = contact.phone || 'our admissions office';
  const email = contact.email || 'the contact page';
  return `Please reach out to authorised institute staff via ${phone} or ${email}, or visit the Contact page (/contact).`;
}

async function handleAssistantMessage({ message, sessionId = 'web-visitor' }) {
  const kb = await getApprovedKnowledge();

  if (kb.settings && kb.settings.enabled === false) {
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'disabled',
    });
    return {
      enabled: false,
      outcome: 'disabled',
      reply: `The automated Admissions Support Assistant is currently paused by the administrator. ${formatContactRoute(kb.contact)}`,
      suggestedActions: [{ label: 'Contact Institute', to: '/contact' }],
    };
  }

  for (const rule of ESCALATION_PATTERNS) {
    if (rule.pattern.test(message)) {
      await AssistantInteraction.create({
        sessionId,
        userMessage: message,
        outcome: 'escalated',
        escalationReason: rule.reason,
      });

      let reply =
        'I cannot process private records, account/password actions, fee exceptions, complaints, or guarantees. An authorised member of institute staff must assist you directly. ';
      if (rule.reason === 'sensitive_credentials_or_payment') {
        reply =
          'For your security, please never share passwords, one-time codes, payment card details, or identity documents in chat. ';
      } else if (rule.reason === 'unauthorized_action_request') {
        reply =
          'I can explain courses and guide you to the enquiry form, but only authorised institute administrators can approve admissions, create student accounts, adjust fees, or issue certificates. ';
      }

      return {
        enabled: true,
        outcome: 'escalated',
        reply: `${reply}${formatContactRoute(kb.contact)}`,
        suggestedActions: [
          { label: 'Contact Staff', to: '/contact' },
          { label: 'Submit Admission Enquiry', to: '/admissions' },
        ],
      };
    }
  }

  const lower = message.toLowerCase();

  if (/\b(fee|fees|tuition|cost|price|charges|timing|timings|start date)\b/i.test(lower)) {
    const matched = kb.courses.find(
      (c) => lower.includes(c.slug.replace(/-/g, ' ')) || lower.includes(c.title.toLowerCase())
    );
    if (matched && matched.showFeeAndSchedule && (matched.fee || matched.schedule)) {
      await AssistantInteraction.create({
        sessionId,
        userMessage: message,
        outcome: 'answered',
        matchedCourseSlug: matched.slug,
      });
      return {
        enabled: true,
        outcome: 'answered',
        reply: `For **${matched.title}**, the published information is: ${matched.schedule ? `Schedule: ${matched.schedule}. ` : ''}${matched.fee ? `Fee: ${matched.fee}.` : ''} Please note that submitting an enquiry is not a confirmed admission—staff will confirm final batch availability.`,
        suggestedActions: [
          { label: `View ${matched.title}`, to: `/courses/${matched.slug}` },
          { label: 'Enquire / Enrol Now', to: `/admissions?course=${matched.slug}` },
        ],
      };
    }

    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'escalated',
      escalationReason: 'fee_or_schedule_confirmation_required',
      matchedCourseSlug: matched?.slug || '',
    });
    return {
      enabled: true,
      outcome: 'escalated',
      reply: `Published fee and batch timing details must be confirmed directly by institute staff${matched ? ` for ${matched.title}` : ''}. ${formatContactRoute(kb.contact)} You can also submit an enquiry and our admissions team will share current options.`,
      suggestedActions: [
        {
          label: 'Submit Enquiry',
          to: matched ? `/admissions?course=${matched.slug}` : '/admissions',
        },
        { label: 'Contact Details', to: '/contact' },
      ],
    };
  }

  if (/\b(agentic ai|three module|3 module|certificate|12 month|twelve month)\b/i.test(lower)) {
    const agentic = kb.courses.find((c) => c.slug === 'agentic-ai');
    if (agentic) {
      await AssistantInteraction.create({
        sessionId,
        userMessage: message,
        outcome: 'answered',
        matchedCourseSlug: 'agentic-ai',
      });
      return {
        enabled: true,
        outcome: 'answered',
        reply:
          'The **Agentic AI** programme consists of **three modules**, each **four months long** (a **12-month** planned pathway in total). The institute awards the **Agentic AI Engineering Certificate** after all required modules and the institute’s completion and assessment requirements are fulfilled (duration alone does not guarantee a certificate). Would you like to view the course page or start an enquiry?',
        suggestedActions: [
          { label: 'View Agentic AI Pathway', to: '/courses/agentic-ai' },
          { label: 'Enquire for Agentic AI', to: '/admissions?course=agentic-ai' },
        ],
      };
    }
  }

  const matchedCourse = kb.courses.find((c) => {
    const slugWords = c.slug.replace(/-/g, ' ');
    return (
      lower.includes(c.title.toLowerCase()) ||
      lower.includes(slugWords) ||
      (c.slug === 'cit' && /\bcit\b/i.test(lower)) ||
      (c.slug === 'n8n' && /\bn8n\b/i.test(lower))
    );
  });

  if (matchedCourse) {
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'answered',
      matchedCourseSlug: matchedCourse.slug,
    });
    const groups =
      matchedCourse.studyGroups?.length > 0
        ? ` Study groups include: ${matchedCourse.studyGroups.join(', ')}.`
        : '';
    const duration = matchedCourse.duration ? ` Planned duration: ${matchedCourse.duration}.` : '';
    return {
      enabled: true,
      outcome: 'answered',
      reply: `**${matchedCourse.title}** (${matchedCourse.category === 'academic' ? 'Academic Class' : 'Professional Course'}): ${matchedCourse.description}${groups}${duration} Would you like to review the full details or fill out the enquiry form for this programme?`,
      suggestedActions: [
        { label: `View ${matchedCourse.title}`, to: `/courses/${matchedCourse.slug}` },
        { label: 'Enquire for This Course', to: `/admissions?course=${matchedCourse.slug}` },
      ],
    };
  }

  if (/\b(academic|school|montessori|class|classes|1-8|9-10|11-12|intermediate|pre-medical|pre-engineering|commerce)\b/i.test(lower)) {
    const academic = kb.courses.filter((c) => c.category === 'academic');
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'answered',
    });
    return {
      enabled: true,
      outcome: 'answered',
      reply: `Our published **Academic Classes** include: ${academic.map((c) => c.title).join(', ')}. Intermediate (Classes 11–12) supports study groups such as Computer Science, Pre-Medical, Pre-Engineering, and Commerce. Which class or study group are you asking about?`,
      suggestedActions: [
        { label: 'Explore Academic Classes', to: '/academics' },
        { label: 'Submit Admission Enquiry', to: '/admissions' },
      ],
    };
  }

  if (/\b(professional|course|courses|english|computer|ai|python|sdk|prompt|vibe|openclaw)\b/i.test(lower)) {
    const prof = kb.courses.filter((c) => c.category === 'professional');
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'answered',
    });
    return {
      enabled: true,
      outcome: 'answered',
      reply: `Our published **Professional Courses & AI Tracks** include: ${prof.map((c) => c.title).join(', ')}. Which course would you like to learn more about?`,
      suggestedActions: [
        { label: 'Explore Professional Courses', to: '/professional-courses' },
        { label: 'Submit Admission Enquiry', to: '/admissions' },
      ],
    };
  }

  if (/\b(admit|admission|enrol|enroll|apply|enquiry|inquiry|form|login|account|portal)\b/i.test(lower)) {
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'enquiry_guided',
    });
    return {
      enabled: true,
      outcome: 'enquiry_guided',
      reply:
        'To apply, submit the **Admission Enquiry** form with the student’s full name, contact number, selected class or course, and privacy consent. Note: an enquiry is not a confirmed admission—our admin staff review applications, approve enrolment, and then send a secure activation link so the student can set a password and sign in to the Student Portal.',
      suggestedActions: [
        { label: 'Open Admission Form', to: '/admissions' },
        { label: 'Student Login', to: '/login' },
      ],
    };
  }

  if (/\b(announcement|news|event|workshop|orientation|date)\b/i.test(lower)) {
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'answered',
    });
    const latestAnn = kb.announcements[0];
    const nextEvent = kb.events[0];
    const parts = [];
    if (latestAnn) parts.push(`Latest announcement: "${latestAnn.title}".`);
    if (nextEvent) {
      parts.push(
        `Upcoming event: "${nextEvent.title}" on ${new Date(nextEvent.startAt).toLocaleDateString()}.`
      );
    }
    return {
      enabled: true,
      outcome: 'answered',
      reply:
        parts.length > 0
          ? `${parts.join(' ')} You can view all published updates on our Announcements & Events page.`
          : 'There are no upcoming published events listed right now. Please check with institute staff for upcoming batch dates.',
      suggestedActions: [{ label: 'View Announcements & Events', to: '/announcements' }],
    };
  }

  const matchedFaq = kb.faqs.find((f) =>
    f.question
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .some((w) => lower.includes(w))
  );
  if (matchedFaq) {
    await AssistantInteraction.create({
      sessionId,
      userMessage: message,
      outcome: 'answered',
    });
    return {
      enabled: true,
      outcome: 'answered',
      reply: `${matchedFaq.answer} Let me know if you would like to open the enquiry form.`,
      suggestedActions: [{ label: 'Admission Enquiry Form', to: '/admissions' }],
    };
  }

  await AssistantInteraction.create({
    sessionId,
    userMessage: message,
    outcome: 'escalated',
    escalationReason: 'not_in_approved_knowledge',
  });
  return {
    enabled: true,
    outcome: 'escalated',
    reply: `I can help with published academic classes (Montessori to Classes 11–12), professional courses (English Language, CIT, Computer Courses, Agentic AI), and guiding you to the admission enquiry form. For anything outside published website information, institute staff must confirm it. ${formatContactRoute(kb.contact)}`,
    suggestedActions: [
      { label: 'Explore Courses', to: '/professional-courses' },
      { label: 'Admission Form', to: '/admissions' },
      { label: 'Contact Staff', to: '/contact' },
    ],
  };
}

module.exports = { handleAssistantMessage };
