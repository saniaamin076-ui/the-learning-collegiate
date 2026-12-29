const bcrypt = require('bcryptjs');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Course = require('../models/Course');
const ClassGroup = require('../models/ClassGroup');
const LearningResource = require('../models/LearningResource');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ModuleProgress = require('../models/ModuleProgress');
const PageContent = require('../models/PageContent');
const { generateReferenceCode } = require('../utils/tokens');

const SEED_COURSES = [
  {
    title: 'Montessori',
    slug: 'montessori',
    category: 'academic',
    programmeType: 'school_class',
    description:
      'Foundational early-childhood education focused on literacy, numeracy, sensory learning, and social confidence.',
    overview:
      'Our Montessori programme provides a warm, structured learning environment where young learners build curiosity, foundational reading and arithmetic habits, and positive classroom routines.',
    targetAudience: 'Early learners beginning their school journey.',
    learningOutcomes: [
      'Early phonics, vocabulary, and reading readiness',
      'Foundational number recognition and basic counting',
      'Fine motor skills and guided creative activities',
      'Classroom communication and collaborative habits',
    ],
    subjects: ['English Phonics', 'Early Numeracy', 'General Awareness', 'Activity & Motor Skills'],
    studyGroups: [],
    duration: 'Academic Year',
    schedule: 'Morning Session (Confirmed at Campus)',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['Parent/guardian admission enquiry', 'Age-appropriate placement review'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 1,
    faqs: [
      {
        question: 'How do parents apply for Montessori admission?',
        answer: 'Submit an admission enquiry online and our admissions staff will guide you through placement and timings.',
      },
    ],
  },
  {
    title: 'Classes 1–8',
    slug: 'classes-1-8',
    category: 'academic',
    programmeType: 'school_class',
    description:
      'Comprehensive primary and middle school coaching building strong core foundations across languages, mathematics, and science.',
    overview:
      'Classes 1–8 support primary and middle school students with concept-driven instruction, regular guided practice, and steady academic mentoring.',
    targetAudience: 'Primary and middle school students from Grade 1 to Grade 8.',
    learningOutcomes: [
      'Strong conceptual clarity in Mathematics and General Science',
      'Improved English reading comprehension and writing structure',
      'Structured study habits and regular revision routines',
    ],
    subjects: ['English', 'Mathematics', 'Science', 'Computer Studies', 'Social Studies', 'Urdu'],
    studyGroups: [],
    duration: 'Academic Year',
    schedule: 'Afternoon / Evening Coaching Batches',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['Previous grade report or placement assessment', 'Parent/guardian contact details'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 2,
    faqs: [
      {
        question: 'Are both school subjects and computer fundamentals included?',
        answer: 'Yes, core academic subjects are supported alongside foundational computer literacy.',
      },
    ],
  },
  {
    title: 'Classes 9–10',
    slug: 'classes-9-10',
    category: 'academic',
    programmeType: 'school_class',
    description:
      'Matriculation-level academic coaching with focused board preparation, conceptual mastery, and regular testing.',
    overview:
      'Designed for secondary school students preparing for Class 9 and Class 10 examinations with structured syllabus coverage and guided problem-solving.',
    targetAudience: 'Secondary school students enrolled in Class 9 and Class 10.',
    learningOutcomes: [
      'Thorough syllabus mastery across core science and arts subjects',
      'Past-paper familiarity and structured exam writing techniques',
      'Confidence in analytical problem solving and practical concepts',
    ],
    subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology / Computer Science', 'English', 'Urdu'],
    studyGroups: ['Science (Biology)', 'Science (Computer Science)'],
    duration: 'Academic Year',
    schedule: 'Afternoon & Evening Batches',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['Class 8 completion record for Class 9; Class 9 record for Class 10'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 3,
    faqs: [
      {
        question: 'Can students choose between Biology and Computer Science?',
        answer: 'Yes, students may select the Biology or Computer Science group according to their school track.',
      },
    ],
  },
  {
    title: 'Classes 11–12',
    slug: 'classes-11-12',
    category: 'academic',
    programmeType: 'school_class',
    description:
      'Intermediate coaching across Computer Science, Pre-Medical, Pre-Engineering, and Commerce study groups.',
    overview:
      'Classes 11–12 prepare Intermediate students for board examinations and higher-education readiness through dedicated subject specialists and structured study groups.',
    targetAudience: 'Intermediate students choosing Computer Science, Pre-Medical, Pre-Engineering, or Commerce.',
    learningOutcomes: [
      'Deep subject preparation tailored to each Intermediate study group',
      'Regular topic tests, feedback, and concept reinforcement',
      'Strong readiness for college and university entrance pathways',
    ],
    subjects: ['English', 'Mathematics / Biology', 'Physics / Accounting', 'Chemistry / Computer Science / Economics'],
    studyGroups: ['Computer Science', 'Pre-Medical', 'Pre-Engineering', 'Commerce'],
    duration: '2-Year Intermediate Pathway (Part I & Part II)',
    schedule: 'Dedicated Morning / Evening Study Groups',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['Matriculation (Class 10) academic record', 'Selection of study group'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 4,
    faqs: [
      {
        question: 'Which study groups are offered in Classes 11–12?',
        answer: 'Computer Science, Pre-Medical, Pre-Engineering, and Commerce are offered, subject to current batch availability.',
      },
    ],
  },
  {
    title: 'English Language',
    slug: 'english-language',
    category: 'professional',
    programmeType: 'professional_course',
    description:
      'Practical spoken English, grammar accuracy, reading comprehension, and workplace communication skills.',
    overview:
      'A structured language programme helping students and professionals build confidence in speaking, writing, listening, and everyday academic or workplace communication.',
    targetAudience: 'School learners, college students, and professionals improving fluency and grammar.',
    learningOutcomes: [
      'Confident spoken communication and pronunciation',
      'Clear sentence structure and practical grammar usage',
      'Academic and professional writing skills',
    ],
    subjects: ['Spoken English', 'Functional Grammar', 'Reading & Vocabulary', 'Business & Academic Writing'],
    studyGroups: [],
    duration: '3 Months per Level',
    schedule: 'Flexible Weekday & Weekend Sessions',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic literacy; placement check may be conducted by staff'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 5,
  },
  {
    title: 'CIT (Certificate in Information Technology)',
    slug: 'cit',
    category: 'professional',
    programmeType: 'professional_course',
    description:
      'Essential computing, office productivity tools, internet skills, and foundational IT workflows.',
    overview:
      'The CIT programme equips beginners and students with practical computer fluency across operating systems, office productivity suites, digital collaboration, and basic IT fundamentals.',
    targetAudience: 'Students and beginners seeking strong day-to-day IT and office computing skills.',
    learningOutcomes: [
      'Confident use of Windows/desktop environments and file management',
      'Document preparation, spreadsheets, and presentations',
      'Safe internet usage, email etiquette, and foundational IT troubleshooting',
    ],
    subjects: ['Computer Fundamentals', 'Word Processing', 'Spreadsheets', 'Presentations', 'Internet & Digital Productivity'],
    studyGroups: [],
    duration: '6 Months',
    schedule: 'Weekday Lab & Lecture Sessions',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['No prior computing experience required'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 6,
  },
  {
    title: 'Computer Courses',
    slug: 'computer-courses',
    category: 'professional',
    programmeType: 'professional_course',
    description:
      'Practical computer skills covering office applications, digital literacy, graphic fundamentals, and coding foundations.',
    overview:
      'Modular computer training tracks tailored for learners who want hands-on practical competence for study, freelancing, or office careers.',
    targetAudience: 'Students, job seekers, and lifelong learners building digital fluency.',
    learningOutcomes: [
      'Hands-on software proficiency in real lab exercises',
      'Structured digital project habits',
      'Readiness for advanced technical and AI tracks',
    ],
    subjects: ['Office Automation', 'Web Basics', 'Digital Productivity', 'Introductory Programming'],
    studyGroups: [],
    duration: '3–6 Months (Track Dependent)',
    schedule: 'Morning & Evening Lab Batches',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: ['Enquiry review with institute coordinator'],
    modules: [],
    isFeatured: true,
    isPublished: true,
    displayOrder: 7,
  },
  {
    title: 'Agentic AI',
    slug: 'agentic-ai',
    category: 'professional',
    programmeType: 'professional_course',
    description:
      'A structured 12-month programme comprising three four-month modules leading toward the Agentic AI Engineering Certificate.',
    overview:
      'The Agentic AI programme is structured into three progressive four-month modules (12 months total). Students learn modern AI foundations, workflow automation, and practical agentic application engineering under guided instruction and assessment.',
    targetAudience: 'Motivated learners, students, and builders aiming to design and deploy AI workflows and agentic systems.',
    learningOutcomes: [
      'Understand core AI workflows, prompt engineering, and Python fundamentals',
      'Build automated workflows and SDK-backed AI assistants',
      'Design, evaluate, and present practical multi-step agentic projects',
    ],
    subjects: [
      'Python for AI',
      'AI Prompt Engineering',
      'n8n Workflows',
      'OpenAI SDK',
      'Gemini SDK',
      'Vibe Coding',
      'OpenClaw',
    ],
    studyGroups: [],
    duration: '12 Months (Three 4-Month Modules)',
    schedule: 'Confirmed by Admissions Office',
    fee: 'Confirmed by Admissions Office',
    showFeeAndSchedule: false,
    admissionRequirements: [
      'Basic computer literacy and readiness for structured technical practice',
      'Admissions review by institute staff',
    ],
    modules: [
      {
        title: 'Module 1 — Foundations & Applied AI Tools',
        description:
          'Core computing readiness, structured prompting, Python essentials, and practical AI productivity workflows.',
        duration: '4 Months',
        prerequisites: 'Basic computer literacy',
        learningOutcomes: [
          'Apply structured AI prompting techniques responsibly',
          'Write foundational Python scripts for AI tasks',
          'Use modern AI content and workflow tools effectively',
        ],
        assessments: 'Module 1 practical evaluation and institute completion check',
        order: 1,
      },
      {
        title: 'Module 2 — Automation, SDKs & Guided Building',
        description:
          'Building connected automations and AI applications using workflow orchestration and modern model SDKs.',
        duration: '4 Months',
        prerequisites: 'Completion of Module 1 requirements',
        learningOutcomes: [
          'Design automated workflows with tools such as n8n',
          'Build structured API integrations using OpenAI SDK and Gemini SDK',
          'Apply disciplined Vibe Coding practices with verification',
        ],
        assessments: 'Module 2 applied project review and assessment',
        order: 2,
      },
      {
        title: 'Module 3 — Agentic Systems & Capstone Engineering',
        description:
          'Designing, testing, and safely deploying multi-step agentic applications and capstone engineering work.',
        duration: '4 Months',
        prerequisites: 'Completion of Module 1 & Module 2 requirements',
        learningOutcomes: [
          'Architect tool-using AI agents with clear safety boundaries',
          'Evaluate reliability, failure handling, and human handoff paths',
          'Deliver a reviewed capstone project meeting institute standards',
        ],
        assessments: 'Final capstone assessment and institute completion review',
        order: 3,
      },
    ],
    certificateInfo:
      'The institute awards the Agentic AI Engineering Certificate only after all three four-month modules and the institute’s completion and assessment requirements are fulfilled. Calendar duration alone does not guarantee certification.',
    faqs: [
      {
        question: 'How long is the Agentic AI programme?',
        answer: 'The programme consists of three modules of four months each, making a 12-month planned pathway.',
      },
      {
        question: 'How is the Agentic AI Engineering Certificate awarded?',
        answer:
          'The certificate is awarded only after completing all required modules and fulfilling the institute’s completion and assessment requirements.',
      },
    ],
    isFeatured: true,
    isPublished: true,
    displayOrder: 8,
  },
  {
    title: 'AI Prompt Engineering',
    slug: 'ai-prompt-engineering',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Structured prompting patterns, evaluation techniques, and reliable instruction design for AI models.',
    overview: 'Learn how to craft clear, testable, repeatable prompts for reasoning, analysis, and structured outputs.',
    targetAudience: 'Students, professionals, and creators working with generative AI tools.',
    learningOutcomes: ['Design structured system and task prompts', 'Reduce ambiguity and verify model outputs'],
    subjects: ['Instruction Design', 'Few-Shot Patterns', 'Output Verification'],
    duration: 'Short Course / Module Topic',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic computer usage'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 9,
  },
  {
    title: 'AI Content Creating',
    slug: 'ai-content-creating',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Ethical and practical AI-assisted writing, visual storytelling, and multimedia content workflows.',
    overview: 'Build structured content workflows combining human editorial judgement with modern AI creation tools.',
    targetAudience: 'Aspiring creators, educators, and digital communicators.',
    learningOutcomes: ['Plan editorial calendars', 'Produce edited, brand-consistent multimedia content'],
    subjects: ['Editorial Workflows', 'Visual Scripting', 'Quality Review'],
    duration: 'Short Course / Workshop',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic computer literacy'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 10,
  },
  {
    title: 'AI Social Media Management',
    slug: 'ai-social-media-management',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Planning, scheduling, audience engagement, and analytics workflows powered by AI tools.',
    overview: 'Practical social channel management using structured content calendars and AI-assisted campaign planning.',
    targetAudience: 'Digital marketers, small business owners, and freelancers.',
    learningOutcomes: ['Build channel strategies', 'Streamline scheduling and engagement reporting'],
    subjects: ['Campaign Planning', 'Content Calendars', 'Analytics Basics'],
    duration: 'Short Course / Workshop',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic internet and social media familiarity'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 11,
  },
  {
    title: 'n8n Workflow Automation',
    slug: 'n8n',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Visual workflow automation connecting APIs, webhooks, databases, and AI nodes using n8n.',
    overview: 'Hands-on training on building deterministic and AI-augmented automations with n8n.',
    targetAudience: 'Builders, operations teams, and Agentic AI learners.',
    learningOutcomes: ['Connect webhooks and REST APIs', 'Build reliable error-handled n8n workflows'],
    subjects: ['Triggers & Webhooks', 'Data Transformation', 'AI Agent Nodes'],
    duration: 'Workshop / Module Topic',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic computing skills'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 12,
  },
  {
    title: 'Vibe Coding',
    slug: 'vibe-coding',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Guided AI-assisted software prototyping with disciplined testing, review, and version control.',
    overview: 'Learn how to turn product ideas into working web prototypes responsibly using AI coding assistants.',
    targetAudience: 'Beginners and builders creating rapid software prototypes.',
    learningOutcomes: ['Break ideas into clear specs', 'Review and verify AI-generated code safely'],
    subjects: ['Spec-Driven Prototyping', 'Code Verification', 'UI Iteration'],
    duration: 'Workshop / Module Topic',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic computer literacy'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 13,
  },
  {
    title: 'Python for AI',
    slug: 'python-for-ai',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Core Python programming, data structures, APIs, and environment setup for AI development.',
    overview: 'Build the programming foundation needed to work confidently with AI SDKs and automation backends.',
    targetAudience: 'Beginners and students preparing for AI engineering.',
    learningOutcomes: ['Write clean Python functions and scripts', 'Consume REST APIs and handle JSON'],
    subjects: ['Python Syntax', 'Data Structures', 'Virtual Environments', 'API Requests'],
    duration: 'Short Course / Module Topic',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic computer literacy'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 14,
  },
  {
    title: 'OpenAI SDK',
    slug: 'openai-sdk',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Building structured tool-calling assistants and production workflows with the OpenAI SDK.',
    overview: 'Practical implementation of chat completions, structured outputs, tool calling, and guardrails.',
    targetAudience: 'Developers and Agentic AI track students.',
    learningOutcomes: ['Implement structured responses', 'Build safe tool-calling workflows'],
    subjects: ['Responses & Tools', 'Structured Outputs', 'Safety Boundaries'],
    duration: 'Module Topic / Workshop',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic Python or JavaScript knowledge'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 15,
  },
  {
    title: 'Gemini SDK',
    slug: 'gemini-sdk',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Multimodal AI application development, function calling, and grounded workflows using Gemini SDK.',
    overview: 'Explore building text, document, and tool-enabled applications with Google Gemini SDKs.',
    targetAudience: 'Developers and Agentic AI track students.',
    learningOutcomes: ['Use multimodal inputs safely', 'Implement function calling with Gemini models'],
    subjects: ['Gemini API', 'Multimodal Prompts', 'Function Calling'],
    duration: 'Module Topic / Workshop',
    showFeeAndSchedule: false,
    admissionRequirements: ['Basic Python or JavaScript knowledge'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 16,
  },
  {
    title: 'OpenClaw',
    slug: 'openclaw',
    category: 'professional',
    programmeType: 'ai_track',
    description: 'Hands-on exploration of OpenClaw agentic automation frameworks and practical workflows.',
    overview: 'Understand OpenClaw agent patterns, configuration, and supervised task execution.',
    targetAudience: 'Learners enrolled in advanced AI automation tracks.',
    learningOutcomes: ['Configure supervised agent workflows', 'Understand safe execution boundaries'],
    subjects: ['Agent Configuration', 'Tool Integration', 'Supervised Execution'],
    duration: 'Module Topic / Workshop',
    showFeeAndSchedule: false,
    admissionRequirements: ['Prior Python/AI fundamentals recommended'],
    isFeatured: false,
    isPublished: true,
    displayOrder: 17,
  },
];

async function seedDatabase() {
  const existingUsersCount = await User.countDocuments();
  const existingCoursesCount = await Course.countDocuments();

  if (existingUsersCount > 0 && existingCoursesCount > 0) {
    return;
  }

  let superAdmin = await User.findOne({ email: 'superadmin@learningcollegiate.edu.pk' });
  if (!superAdmin) {
    const hash = await bcrypt.hash('SuperAdmin#2026!', 10);
    superAdmin = await User.create({
      fullName: 'Director Administration',
      email: 'superadmin@learningcollegiate.edu.pk',
      phone: '+92-300-0000001',
      passwordHash: hash,
      role: 'super_admin',
      status: 'active',
    });
  }

  let adminUser = await User.findOne({ email: 'admin@learningcollegiate.edu.pk' });
  if (!adminUser) {
    const hash = await bcrypt.hash('Admin#2026!', 10);
    adminUser = await User.create({
      fullName: 'Admissions Coordinator',
      email: 'admin@learningcollegiate.edu.pk',
      phone: '+92-300-0000002',
      passwordHash: hash,
      role: 'admin',
      status: 'active',
    });
  }

  let teacherUser = await User.findOne({ email: 'teacher@learningcollegiate.edu.pk' });
  if (!teacherUser) {
    const hash = await bcrypt.hash('Teacher#2026!', 10);
    teacherUser = await User.create({
      fullName: 'Ustad Bilal Tariq',
      email: 'teacher@learningcollegiate.edu.pk',
      phone: '+92-300-0000003',
      passwordHash: hash,
      role: 'teacher',
      status: 'active',
    });
  }

  if (existingCoursesCount === 0) {
    await Course.insertMany(SEED_COURSES);
  }

  const courses = await Course.find();
  const courseBySlug = Object.fromEntries(courses.map((c) => [c.slug, c]));

  const agenticCourse = courseBySlug['agentic-ai'];
  const class1112Course = courseBySlug['classes-11-12'];
  const citCourse = courseBySlug['cit'];

  let studentOne = await User.findOne({ email: 'student@learningcollegiate.edu.pk' });
  if (!studentOne) {
    const hash = await bcrypt.hash('Student#2026!', 10);
    studentOne = await User.create({
      fullName: 'Sara Ahmed',
      email: 'student@learningcollegiate.edu.pk',
      phone: '+92-300-1112233',
      passwordHash: hash,
      role: 'student',
      status: 'active',
    });
  }

  let studentTwo = await User.findOne({ email: 'student2@learningcollegiate.edu.pk' });
  if (!studentTwo) {
    const hash = await bcrypt.hash('Student2#2026!', 10);
    studentTwo = await User.create({
      fullName: 'Hamza Ali',
      email: 'student2@learningcollegiate.edu.pk',
      phone: '+92-300-4445566',
      passwordHash: hash,
      role: 'student',
      status: 'active',
    });
  }

  const classGroupsCount = await ClassGroup.countDocuments();
  let agenticBatch = null;
  let csBatch = null;
  let citBatch = null;

  if (classGroupsCount === 0 && agenticCourse && class1112Course && citCourse) {
    agenticBatch = await ClassGroup.create({
      name: 'Agentic AI — Cohort A',
      courseId: agenticCourse._id,
      teacherIds: [teacherUser._id],
      schedule: 'Mon & Wed • 6:00 PM – 8:00 PM',
      roomOrPlatform: 'AI Lab 1 / Online Live Room',
      studentIds: [studentOne._id],
      meetingLink: 'https://meet.google.com/example-agentic-ai',
      isActive: true,
    });

    csBatch = await ClassGroup.create({
      name: 'Classes 11–12 Computer Science (Evening)',
      courseId: class1112Course._id,
      teacherIds: [teacherUser._id],
      schedule: 'Mon–Fri • 4:00 PM – 5:45 PM',
      roomOrPlatform: 'Room 204',
      studentIds: [studentOne._id],
      meetingLink: 'https://meet.google.com/example-cs-11-12',
      isActive: true,
    });

    citBatch = await ClassGroup.create({
      name: 'CIT Evening Practical Batch',
      courseId: citCourse._id,
      teacherIds: [teacherUser._id],
      schedule: 'Tue & Thu • 5:00 PM – 7:00 PM',
      roomOrPlatform: 'Computer Lab 2',
      studentIds: [studentTwo._id],
      meetingLink: 'https://meet.google.com/example-cit-batch',
      isActive: true,
    });

    await StudentProfile.findOneAndUpdate(
      { userId: studentOne._id },
      {
        userId: studentOne._id,
        studentCode: 'TLC-2026-1001',
        guardianName: 'Tariq Ahmed',
        previousEducation: 'Matriculation (Science)',
        enrolledProgrammes: [agenticCourse._id, class1112Course._id],
        assignedClassIds: [agenticBatch._id, csBatch._id],
        status: 'active',
      },
      { upsert: true, returnDocument: 'after' }
    );

    await StudentProfile.findOneAndUpdate(
      { userId: studentTwo._id },
      {
        userId: studentTwo._id,
        studentCode: 'TLC-2026-1002',
        guardianName: 'Rashid Ali',
        previousEducation: 'Matriculation',
        enrolledProgrammes: [citCourse._id],
        assignedClassIds: [citBatch._id],
        status: 'active',
      },
      { upsert: true, returnDocument: 'after' }
    );

    if (agenticCourse.modules?.length >= 3) {
      await ModuleProgress.create([
        {
          studentId: studentOne._id,
          courseId: agenticCourse._id,
          moduleId: agenticCourse.modules[0]._id,
          status: 'completed',
          assessmentPassed: true,
          completedAt: new Date(),
          approvedBy: adminUser._id,
          notes: 'Completed Module 1 project and assessment.',
        },
        {
          studentId: studentOne._id,
          courseId: agenticCourse._id,
          moduleId: agenticCourse.modules[1]._id,
          status: 'in_progress',
          assessmentPassed: false,
          notes: 'Currently building n8n & SDK workflows.',
        },
        {
          studentId: studentOne._id,
          courseId: agenticCourse._id,
          moduleId: agenticCourse.modules[2]._id,
          status: 'not_started',
          assessmentPassed: false,
        },
      ]);
    }

    await LearningResource.create([
      {
        title: 'Module 1: Python & Prompting Handbook (PDF)',
        description: 'Structured course guide covering Python basics and prompt design patterns.',
        resourceType: 'document',
        resourceUrl: 'https://docs.python.org/3/tutorial/index.html',
        courseId: agenticCourse._id,
        classGroupId: agenticBatch._id,
        uploadedBy: adminUser._id,
        visibility: 'class_only',
      },
      {
        title: 'Agentic Workflows Architecture Recording',
        description: 'Recorded walkthrough of tool-using workflows and safety boundaries.',
        resourceType: 'video',
        resourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        courseId: agenticCourse._id,
        classGroupId: agenticBatch._id,
        uploadedBy: adminUser._id,
        visibility: 'enrolled_students',
      },
      {
        title: 'Intermediate Computer Science Study Guide',
        description: 'Core programming concepts and exam revision notes for Classes 11–12.',
        resourceType: 'link',
        resourceUrl: 'https://developer.mozilla.org/en-US/docs/Learn',
        courseId: class1112Course._id,
        classGroupId: csBatch._id,
        uploadedBy: adminUser._id,
        visibility: 'class_only',
      },
      {
        title: 'CIT Spreadsheet & Office Lab Workbook',
        description: 'Lab exercises strictly for CIT Evening Practical Batch.',
        resourceType: 'document',
        resourceUrl: 'https://support.microsoft.com/en-us/office',
        courseId: citCourse._id,
        classGroupId: citBatch._id,
        uploadedBy: adminUser._id,
        visibility: 'class_only',
      },
    ]);
  }

  const announcementsCount = await Announcement.countDocuments();
  if (announcementsCount === 0) {
    await Announcement.create([
      {
        title: 'Admissions Open for Academic & Professional Tracks',
        body: 'Enquiries are now open for Montessori through Classes 11–12 as well as English Language, CIT, Computer Courses, and the 12-month Agentic AI pathway. Submit an online enquiry to schedule a guidance call with our admissions team.',
        category: 'admissions',
        audience: 'public',
        isPublished: true,
        createdBy: adminUser._id,
      },
      {
        title: 'New Agentic AI Cohort — Three-Module Pathway Overview',
        body: 'Prospective learners interested in practical AI engineering can explore our three four-month modules covering foundations, SDK integrations, and supervised agentic systems.',
        category: 'professional',
        audience: 'public',
        courseId: agenticCourse?._id || null,
        isPublished: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Agentic AI Cohort A: Module 2 Project Submission Reminder',
        body: 'Students in Agentic AI Cohort A are reminded to review the Module 2 assessment checklist inside the Learning Resources tab before next week’s lab session.',
        category: 'class',
        audience: 'students',
        courseId: agenticCourse?._id || null,
        classGroupId: agenticBatch?._id || null,
        isPublished: true,
        createdBy: adminUser._id,
      },
    ]);
  }

  const eventsCount = await Event.countDocuments();
  if (eventsCount === 0) {
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const twoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    await Event.create([
      {
        title: 'Academic & AI Programmes Open Counselling Session',
        body: 'Meet faculty coordinators to discuss school study groups (Classes 9–12) and the 12-month Agentic AI pathway.',
        category: 'Admissions Orientation',
        location: 'The Learning Collegiate Main Campus',
        startAt: nextWeek,
        isPublished: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Hands-on Workshop: Introduction to Automation & Prompting',
        body: 'An introductory seminar for prospective students exploring Python for AI, n8n, and modern workflow tools.',
        category: 'Workshop',
        location: 'AI & Computer Lab',
        startAt: twoWeeks,
        isPublished: true,
        createdBy: adminUser._id,
      },
    ]);
  }

  const enquiriesCount = await AdmissionEnquiry.countDocuments();
  if (enquiriesCount === 0 && agenticCourse && class1112Course) {
    await AdmissionEnquiry.create([
      {
        referenceCode: generateReferenceCode('ENQ'),
        studentName: 'Ayesha Siddiqui',
        guardianName: 'Kamran Siddiqui',
        phone: '+92-321-7788990',
        email: 'ayesha.siddiqui@example.com',
        courseId: class1112Course._id,
        courseTitleSnapshot: class1112Course.title,
        studyGroup: 'Pre-Medical',
        previousEducation: 'Matriculation (Science)',
        message: 'Looking for afternoon Pre-Medical coaching timings.',
        privacyConsent: true,
        status: 'new',
      },
      {
        referenceCode: generateReferenceCode('ENQ'),
        studentName: 'Usman Farooq',
        guardianName: '',
        phone: '+92-333-5544332',
        email: 'usman.farooq@example.com',
        courseId: agenticCourse._id,
        courseTitleSnapshot: agenticCourse.title,
        previousEducation: 'Intermediate Computer Science',
        message: 'Interested in the 12-month Agentic AI programme.',
        privacyConsent: true,
        status: 'under_review',
      },
    ]);
  }

  const contentSeeds = [
    {
      key: 'home',
      title: 'Home Page Content',
      data: {
        heroHeadline: 'Learn Today. Build Your Future.',
        heroSubtext:
          'Academic excellence and future-ready professional skills — from school education to modern computer and AI programmes.',
        whyChooseUs: [
          {
            title: 'Academic & Professional Learning in One Place',
            description:
              'Structured support from Montessori through Classes 11–12 alongside practical English, IT, and AI career programmes.',
          },
          {
            title: 'Structured Course Pathways',
            description:
              'Clear syllabi, Intermediate study groups, and our progressive three-module Agentic AI pathway keep learners focused.',
          },
          {
            title: 'Practical Computer & AI Learning',
            description:
              'Hands-on training in CIT, Python for AI, workflow automation, and supervised agentic engineering.',
          },
          {
            title: 'Dedicated Student Learning Support',
            description:
              'Enrolled students access organised schedules, authorised online class links, and curated learning materials in one portal.',
          },
        ],
      },
    },
    {
      key: 'about',
      title: 'About The Learning Collegiate',
      data: {
        headline: 'Guiding Academic Foundations & Future-Ready Technical Skills',
        mission:
          'The Learning Collegiate brings together dependable school-level academic coaching and practical technology training so students grow with clarity, discipline, and confidence.',
        vision:
          'To provide welcoming, well-organised education where school learners and aspiring technology professionals receive structured mentorship and clear learning pathways.',
        pillars: [
          'School coaching from Montessori to Classes 11–12 across Computer Science, Pre-Medical, Pre-Engineering, and Commerce.',
          'Professional skill programmes in English Language, CIT, Computer Courses, and our 12-month Agentic AI pathway.',
          'Dedicated student portal access after verified admission approval.',
        ],
      },
    },
    {
      key: 'contact',
      title: 'Institute Contact Details',
      data: {
        instituteName: 'The Learning Collegiate',
        address: 'Main Campus — Details confirmed by Administration',
        phone: '+92-300-0000100',
        email: 'admissions@learningcollegiate.edu.pk',
        officeHours: 'Monday – Saturday, 9:00 AM – 7:00 PM',
        socialLinks: {
          facebook: 'https://facebook.com',
          linkedin: 'https://linkedin.com',
          youtube: 'https://youtube.com',
        },
      },
    },
    {
      key: 'policies',
      title: 'Admissions & Privacy Policies',
      data: {
        admissionsPolicy:
          'Submitting an online form creates an admission enquiry. Admissions staff review eligibility, study group availability, and schedules before confirming enrolment and issuing a student account activation link.',
        privacySummary:
          'We collect only the student and parent/guardian details required to process admissions enquiries and deliver enrolled student portal access. Student data is never displayed publicly.',
        certificatePolicy:
          'Certificates—including the Agentic AI Engineering Certificate—are awarded only after completing all required modules and meeting the institute’s completion and assessment requirements.',
      },
    },
    {
      key: 'faqs',
      title: 'Approved Admissions FAQs',
      data: {
        items: [
          {
            question: 'Does submitting the online form immediately enrol a student?',
            answer:
              'No. Submitting the form records an admission enquiry. Our admissions staff review your enquiry, confirm batch details, and approve enrolment before creating a student account.',
          },
          {
            question: 'How does the Agentic AI programme work?',
            answer:
              'The Agentic AI programme consists of three modules of four months each (12 months total). The Agentic AI Engineering Certificate is awarded after all required modules and the institute’s completion and assessment requirements are met.',
          },
          {
            question: 'How do enrolled students receive their portal login?',
            answer:
              'Once an administrator approves an admission and creates the student record, the student receives a secure single-use activation link to set their own password.',
          },
        ],
      },
    },
    {
      key: 'assistantSettings',
      title: 'Admissions Support Assistant Settings',
      data: {
        enabled: true,
        assistantName: 'Admissions Support Assistant',
        welcomeMessage:
          'Assalamu Alaikum / Hello! I am the Admissions Support Assistant for The Learning Collegiate. Ask me about our academic classes, professional courses, the 3-module Agentic AI pathway, or how to submit an enquiry.',
      },
    },
  ];

  for (const item of contentSeeds) {
    await PageContent.findOneAndUpdate(
      { key: item.key },
      { ...item, updatedBy: superAdmin._id },
      { upsert: true }
    );
  }
}

module.exports = { seedDatabase };
