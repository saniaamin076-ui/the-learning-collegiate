const { z } = require('zod');

const objectIdRegex = /^[a-fA-F0-9]{24}$/;
const objectIdSchema = z.string().regex(objectIdRegex, 'Invalid ID format');

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const activateAccountSchema = z.object({
  token: z.string().trim().min(16, 'Invalid activation token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password is too long'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password is too long'),
});

const admissionEnquirySchema = z.object({
  studentName: z.string().trim().min(2, 'Student full name is required').max(120),
  guardianName: z.string().trim().max(120).optional().default(''),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid contact number')
    .max(30, 'Contact number is too long'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),
  courseId: objectIdSchema,
  studyGroup: z.string().trim().max(100).optional().default(''),
  previousEducation: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().max(1500).optional().default(''),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the privacy notice before submitting.' }),
  }),
});

const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Your name is required').max(120),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),
  phone: z.string().trim().min(7, 'Enter a valid contact number').max(30),
  subject: z.string().trim().max(160).optional().default('General Enquiry'),
  message: z.string().trim().min(5, 'Please enter your message').max(2000),
});

const admissionStatusUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'under_review', 'approved', 'rejected', 'enrolled']),
  adminNotes: z.string().trim().max(2000).optional(),
});

const approveEnquiryStudentSchema = z.object({
  email: z.string().trim().email('A valid email address is required for account activation'),
  classGroupIds: z.array(objectIdSchema).optional().default([]),
  activateImmediately: z.boolean().optional().default(false),
  adminNotes: z.string().trim().max(2000).optional(),
});

const createStudentSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Valid phone is required').max(30),
  guardianName: z.string().trim().max(120).optional().default(''),
  previousEducation: z.string().trim().max(200).optional().default(''),
  enrolledProgrammes: z.array(objectIdSchema).optional().default([]),
  assignedClassIds: z.array(objectIdSchema).optional().default([]),
  enrolmentId: objectIdSchema.optional().nullable(),
});

const updateStudentSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(7).max(30).optional(),
  guardianName: z.string().trim().max(120).optional(),
  status: z.enum(['pending', 'active', 'suspended']).optional(),
  enrolledProgrammes: z.array(objectIdSchema).optional(),
  assignedClassIds: z.array(objectIdSchema).optional(),
});

const moduleInputSchema = z.object({
  _id: objectIdSchema.optional(),
  title: z.string().trim().min(1, 'Module title is required'),
  description: z.string().trim().optional().default(''),
  duration: z.string().trim().optional().default(''),
  prerequisites: z.string().trim().optional().default(''),
  learningOutcomes: z.array(z.string().trim()).optional().default([]),
  assessments: z.string().trim().optional().default(''),
  order: z.number().int().min(1).optional().default(1),
});

const courseSchema = z.object({
  title: z.string().trim().min(2, 'Course title is required').max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  category: z.enum(['academic', 'professional']),
  programmeType: z
    .enum(['school_class', 'professional_course', 'ai_track', 'workshop'])
    .optional()
    .default('professional_course'),
  description: z.string().trim().min(5, 'Short description is required'),
  overview: z.string().trim().optional().default(''),
  targetAudience: z.string().trim().optional().default(''),
  learningOutcomes: z.array(z.string().trim()).optional().default([]),
  subjects: z.array(z.string().trim()).optional().default([]),
  studyGroups: z.array(z.string().trim()).optional().default([]),
  duration: z.string().trim().optional().default(''),
  schedule: z.string().trim().optional().default(''),
  fee: z.string().trim().optional().default(''),
  showFeeAndSchedule: z.boolean().optional().default(false),
  admissionRequirements: z.array(z.string().trim()).optional().default([]),
  modules: z.array(moduleInputSchema).optional().default([]),
  certificateInfo: z.string().trim().optional().default(''),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(2),
        answer: z.string().trim().min(2),
      })
    )
    .optional()
    .default([]),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  displayOrder: z.number().int().optional().default(0),
});

const classGroupSchema = z.object({
  name: z.string().trim().min(2, 'Class group name is required').max(140),
  courseId: objectIdSchema,
  teacherIds: z.array(objectIdSchema).optional().default([]),
  schedule: z.string().trim().optional().default(''),
  roomOrPlatform: z.string().trim().optional().default(''),
  studentIds: z.array(objectIdSchema).optional().default([]),
  meetingLink: z
    .string()
    .trim()
    .url('Meeting link must be a valid URL')
    .optional()
    .or(z.literal('')),
  isActive: z.boolean().optional().default(true),
});

const learningResourceSchema = z.object({
  title: z.string().trim().min(2, 'Resource title is required').max(160),
  description: z.string().trim().max(1000).optional().default(''),
  resourceType: z.enum(['document', 'video', 'link']),
  resourceUrl: z.string().trim().min(1, 'Resource URL or uploaded file path is required'),
  fileName: z.string().trim().optional().default(''),
  courseId: objectIdSchema,
  classGroupId: objectIdSchema.optional().nullable().or(z.literal('')),
  visibility: z
    .enum(['enrolled_students', 'class_only', 'admin_only'])
    .optional()
    .default('enrolled_students'),
});

const announcementSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(180),
  body: z.string().trim().min(5, 'Announcement body is required'),
  category: z.enum(['general', 'academic', 'professional', 'admissions', 'class']).default('general'),
  audience: z.enum(['public', 'students']).default('public'),
  courseId: objectIdSchema.optional().nullable().or(z.literal('')),
  classGroupId: objectIdSchema.optional().nullable().or(z.literal('')),
  isPublished: z.boolean().optional().default(true),
});

const eventSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(180),
  body: z.string().trim().min(5, 'Event details are required'),
  category: z.string().trim().optional().default('Institute Event'),
  location: z.string().trim().optional().default('Main Campus'),
  startAt: z.string().min(1, 'Start date/time is required'),
  endAt: z.string().optional().nullable().or(z.literal('')),
  isPublished: z.boolean().optional().default(true),
});

const studentProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(7).max(30).optional(),
});

const moduleProgressUpdateSchema = z.object({
  studentId: objectIdSchema,
  courseId: objectIdSchema,
  moduleId: objectIdSchema,
  status: z.enum(['not_started', 'in_progress', 'completed']),
  assessmentPassed: z.boolean().optional().default(false),
  notes: z.string().trim().max(500).optional().default(''),
});

const assistantChatSchema = z.object({
  message: z.string().trim().min(1, 'Please enter a message').max(800),
  sessionId: z.string().trim().max(80).optional().default('web-visitor'),
});

const adminUserCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).optional().default(''),
  role: z.enum(['admin', 'teacher']),
  password: z.string().min(8).max(128),
});

module.exports = {
  objectIdSchema,
  loginSchema,
  activateAccountSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  admissionEnquirySchema,
  contactEnquirySchema,
  admissionStatusUpdateSchema,
  approveEnquiryStudentSchema,
  createStudentSchema,
  updateStudentSchema,
  courseSchema,
  classGroupSchema,
  learningResourceSchema,
  announcementSchema,
  eventSchema,
  studentProfileUpdateSchema,
  moduleProgressUpdateSchema,
  assistantChatSchema,
  adminUserCreateSchema,
};
