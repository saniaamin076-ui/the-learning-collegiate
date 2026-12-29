# Product Requirements Document (PRD)
## The Learning Collegiate — Full-Stack Education Website & Student Portal

**Version:** 1.0  
**Status:** Initial project specification  
**Product type:** Responsive coaching-centre website, admissions system, student portal, and admin dashboard

---

## 1. Product Overview

The Learning Collegiate is a coaching and professional-training institute. It provides academic education from Montessori to Class 12, along with professional courses such as English Language, CIT, and Agentic AI.

The institute needs a modern, fully dynamic website where visitors can understand its programmes, contact the institute, and submit admission enquiries. After an enrolment is reviewed and approved by an authorised administrator, the institute should be able to create a student account with a secure login for the relevant class or course.

The platform will also provide a student portal for accessing assigned learning material and online classes, plus an admin panel for managing website content, enquiries, admissions, users, courses, and announcements.

## 2. Product Vision

Create one central digital platform for The Learning Collegiate that supports:
- Public information and promotion of the institute.
- Course discovery and online admission enquiries.
- Admission review and student account creation.
- Class/course-specific student access.
- Online learning resources and class links.
- Administrative management without editing source code.

## 3. Reference Website & Design Direction

Reference: https://masjidqubaa.org.au/

Use the reference as inspiration for its information architecture and presentation:
- Clear navigation with well-separated sections.
- Strong hero area with a concise headline and primary calls to action.
- Featured programmes presented as cards.
- Announcements and upcoming events.
- Institutional highlights and statistics.
- Clear contact information and a structured footer.

Do not copy the reference site's branding, text, images, or exact layout. Create an original education-focused identity for The Learning Collegiate.

## 4. Target Users

1. **Visitor / Parent:** explores classes, courses, facilities, and admission information.
2. **Prospective Student:** submits an enquiry or admission application.
3. **Enrolled Student:** signs in to access their assigned portal.
4. **Teacher (future/optional role):** views assigned classes and shares learning material.
5. **Administrator:** manages enquiries, admissions, students, courses, content, and settings.
6. **Super Admin:** manages administrator accounts and sensitive system settings.

## 5. Academic Programmes

### 5.1 School / Academic Classes
- Montessori
- Classes 1–8
- Classes 9–10
- Classes 11–12

### 5.2 Intermediate Study Groups
- Computer Science
- Pre-Medical
- Pre-Engineering
- Commerce

The admin must be able to edit class names, descriptions, subjects, schedules, fees, and availability. The listed groups should not be treated as fixed database values.

### 5.3 Professional Courses
- English Language
- Computer Courses
- CIT
- Agentic AI

### 5.4 Agentic AI Programme
The Agentic AI programme has three modules. Each module is four months long. Completion of all three modules (12 months in total) leads to the institute's Agentic AI Engineering Certificate, subject to the institute's completion and assessment rules.

The admin should be able to manage module titles, descriptions, duration, prerequisites, learning outcomes, assessments, and certificate eligibility. Do not automatically issue a certificate merely because a calendar duration has passed.

### 5.5 Additional AI / Technology Topics
- AI Prompt Engineering
- AI Content Creating
- AI Social Media Management
- n8n
- Vibe Coding
- Python for AI
- OpenAI SDK
- Gemini SDK
- OpenClaw

The institute should be able to decide whether these are standalone courses, topics inside a course, or short workshops.

## 6. Core Website Requirements

### 6.1 Public Pages
- Home
- About The Learning Collegiate
- Academic Classes
- Professional Courses
- Course Details
- Admissions / Enrol Now
- Events & Announcements
- Contact Us
- Login
- Privacy Policy
- Terms & Conditions (recommended)

### 6.2 Home Page Sections
- Header with logo, navigation, and admission CTA.
- Hero section with institute message and prominent Enrol Now / Explore Courses actions.
- Academic classes overview.
- Professional courses overview.
- Featured Agentic AI programme and its three-module pathway.
- Why choose The Learning Collegiate.
- Announcements / upcoming events.
- Enquiry or admission CTA.
- Contact details, social links, and footer.

### 6.3 Dynamic Content
Administrators must be able to create, edit, publish, unpublish, and delete (where appropriate):
- Course and class listings.
- Course descriptions and module details.
- Announcements and events.
- Home page highlights.
- Contact details and social links.
- FAQs and selected website content.

## 7. Enquiry & Admission Requirements

1. A visitor selects a class or course.
2. The visitor completes an enquiry/admission form.
3. The system validates required fields and stores the submission.
4. The admin sees the enquiry in the dashboard.
5. Admin can mark it New, Contacted, Under Review, Approved, Rejected, or Enrolled.
6. On approval, an authorised admin creates or activates a student record.
7. The system assigns the student to the correct class/course.
8. A secure account activation or password setup process is provided.
9. The student can then sign in to the relevant portal.

Suggested form fields:
- Student full name
- Parent/guardian name (where applicable)
- Contact number
- Email (if available)
- Current class / selected course
- Previous education (optional)
- Message
- Consent to the institute's privacy notice

Collect only information needed for admissions. Avoid displaying private student information publicly.

## 8. Student Portal Requirements

- Secure login and logout.
- Student profile with limited editable fields.
- Assigned class/course information.
- Class schedule and online class links.
- Learning materials (PDFs, documents, links, and recorded lessons where permitted).
- Announcements relevant to the student's class.
- Module progress for structured programmes such as Agentic AI.
- Assessment / assignment information (phase 2 if not included in MVP).
- Password reset / account recovery.
- Access restricted to the student's assigned class or course.

The portal is a learning access area, not a video-conferencing system. For live classes, the first release may store authorised meeting links from the institute's chosen provider.

## 9. Admin Panel Requirements

- Admin authentication and role-based permissions.
- Dashboard summary: new enquiries, pending admissions, active students, active courses.
- Enquiry management and status updates.
- Admission approval / rejection.
- Student creation, activation, suspension, and class/course assignment.
- Course, class, subject, and module management.
- Upload and manage learning resources.
- Add online class links and schedules.
- Publish announcements and events.
- Manage website pages and home page sections.
- Manage teacher accounts (if enabled).
- Audit trail for important administrative actions.
- Search, filters, and pagination.

## 10. Non-Functional Requirements

- Responsive on mobile, tablet, and desktop.
- Accessible navigation, readable typography, and clear form labels.
- Secure password hashing and protected routes.
- Server-side validation for all important inputs.
- Role-based access control.
- HTTPS in production.
- Backups and a documented restore process.
- Reasonable page performance and image optimisation.
- SEO-friendly public pages and metadata.
- Error handling and useful admin feedback.
- Privacy-conscious handling of student and guardian data.

## 11. MVP Scope

**MVP includes:**
- Public website and dynamic course pages.
- Enquiry/admission form.
- Admin dashboard and enquiry workflow.
- Admin-created student accounts with secure activation.
- Student login and basic student portal.
- Class/course assignment.
- Learning resources, schedules, and online class links.
- Dynamic announcements and events.

**Later phases:**
- Online fee payment and receipts.
- Attendance.
- Assignments, quizzes, and marks.
- Parent/guardian portal.
- Teacher portal and permissions.
- Automated certificates with approval workflow.
- Notifications by email/SMS/WhatsApp through approved providers.
- Live video classroom integration.

## 12. Success Measures

- Visitors can find the right programme without staff assistance.
- Admission enquiries appear in the admin panel reliably.
- Admins can update course and announcement content without a developer.
- Approved students can securely access only their assigned learning area.
- The website works well on common mobile and desktop screen sizes.

## 13. Assumptions & Decisions to Confirm

- Institute branding, logo, approved photos, address, phone, and social links will be supplied.
- Course fees, timings, admission rules, and exact module names will be confirmed by the institute.
- The institute will choose its live-class provider.
- Student credentials should be activated through a secure setup/reset link rather than sending a permanent plain-text password.
- Certificate wording, assessment criteria, and approval authority must be confirmed before implementation.
