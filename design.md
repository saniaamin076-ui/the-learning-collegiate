# Design Specification
## The Learning Collegiate — Website, Student Portal & Admin Panel

**Version:** 1.0  
**Design direction:** Modern, welcoming, trustworthy education institute

---

## 1. Design Inspiration

Reference website: https://masjidqubaa.org.au/

Take inspiration from the reference's:
- Clear top navigation.
- Spacious hero section and prominent calls to action.
- Well-organised programme cards.
- Featured information and announcement sections.
- Institutional highlights.
- Structured footer and contact details.

Create an original design for The Learning Collegiate. Do not reuse the reference site's logo, images, wording, or exact visual identity.

## 2. Brand Personality

The website should feel:
- Educational and trustworthy.
- Modern and technology-aware.
- Welcoming to students and parents.
- Organised and easy to navigate.
- Professional without looking overly corporate.

## 3. Suggested Visual System

These are starting design tokens and may be adjusted after the institute supplies its logo.

### Colours
- Primary navy: `#142B4A`
- Secondary blue: `#2463A6`
- Accent gold: `#E7B64A`
- Background: `#F7F9FC`
- Surface: `#FFFFFF`
- Main text: `#172334`
- Muted text: `#667085`
- Success: `#21845A`
- Border: `#E4EAF1`

Use navy and blue for trust and clarity, with gold reserved for important calls to action and highlights. Maintain sufficient contrast.

### Typography
- Headings: Poppins or a similar geometric sans-serif.
- Body: Inter or a highly readable sans-serif.
- Use a consistent type scale and comfortable line spacing.
- Avoid small text for important navigation and form labels.

### Layout
- Responsive max-width content container.
- Consistent spacing scale.
- Rounded cards with subtle borders/shadows.
- Clear visual hierarchy.
- Large, authentic education-related photography supplied or approved by the institute.

## 4. Public Website Navigation

Suggested desktop navigation:
- Home
- About
- Academic Classes
- Professional Courses
- Admissions
- Contact
- Student Login

On mobile, use a compact menu with a clearly visible Enrol Now action.

## 5. Home Page Layout

### Section 1 — Header
- Institute logo and name.
- Main navigation.
- Student Login.
- Enrol Now button.

### Section 2 — Hero
Suggested headline:
**Learn Today. Build Your Future.**

Suggested supporting text:
Academic excellence and future-ready professional skills — from school education to modern computer and AI programmes.

Primary CTA: **Explore Courses**  
Secondary CTA: **Enrol Now**

Use an approved classroom/student-learning image. Avoid generic images that misrepresent the institute.

### Section 3 — Academic Classes
Display category cards for:
- Montessori
- Classes 1–8
- Classes 9–10
- Classes 11–12

Show the relevant study groups (Computer Science, Pre-Medical, Pre-Engineering, Commerce) where applicable.

### Section 4 — Professional Courses
Cards for:
- English Language
- CIT
- Computer Courses
- Agentic AI

Each card should have a short description and a View Details link.

### Section 5 — Agentic AI Feature
Show a clear three-step module pathway:
- Module 1 — 4 Months
- Module 2 — 4 Months
- Module 3 — 4 Months

Show the 12-month overall pathway and certificate outcome, with a note that certificate eligibility depends on completion and assessment requirements.

### Section 6 — Why Choose Us
Use only institute-approved claims, such as:
- Academic and professional learning in one place.
- Structured course pathways.
- Practical computer and AI learning.
- Student learning support.

Do not invent placement rates, pass rates, or student counts.

### Section 7 — Announcements & Events
- Latest announcements.
- Upcoming events or admission dates.
- Admin-managed publish/unpublish controls.

### Section 8 — Enrolment CTA
A clear callout encouraging visitors to submit an enquiry or admission application.

### Section 9 — Footer
- Logo and short institute description.
- Quick links.
- Course links.
- Contact information.
- Social media links.
- Privacy policy and copyright.

## 6. Course Details Page

Each course page should contain:
- Course title and category.
- Overview.
- Who the course is for.
- Learning outcomes.
- Topics/modules.
- Duration.
- Schedule and fee (only if approved for public display).
- Admission requirements.
- FAQs.
- Enrol Now CTA.

For Agentic AI, display the three four-month modules and certificate conditions.

## 7. Admission Form Design

Keep the form simple and divide it into readable groups:
1. Student information.
2. Parent/guardian contact (where applicable).
3. Class or course selection.
4. Optional message.
5. Privacy consent.
6. Submit button.

Show inline validation and a clear success/reference message. Do not ask users to create a password on the public enquiry form.

## 8. Student Portal Design

### Student sidebar/navigation
- Dashboard
- My Courses
- My Classes
- Learning Resources
- Schedule
- Announcements
- My Profile
- Logout

### Dashboard content
- Welcome message.
- Assigned courses/classes.
- Next scheduled class.
- Latest class announcement.
- Recently added learning resources.
- Module progress where enabled.

Students should only see their own assigned content. Do not show admin-only data in the student interface.

## 9. Admin Panel Design

### Admin navigation
- Overview
- Enquiries
- Admissions
- Students
- Teachers (optional)
- Courses & Classes
- Learning Resources
- Announcements
- Events
- Website Content
- Settings
- Audit Log

### Dashboard widgets
- New enquiries.
- Applications awaiting review.
- Active students.
- Published courses.
- Recent admin activity.

### Management tables
Use search, filters, pagination, clear status labels, and confirmation before destructive actions. Use separate detail pages or drawers for full records rather than overcrowding tables.

## 10. Interaction & Responsive Behaviour

- Buttons have clear hover, focus, disabled, and loading states.
- Forms show field-level errors and submission feedback.
- Navigation is keyboard accessible.
- Cards stack into one column on narrow mobile screens.
- Admin tables become horizontally scrollable or use mobile-friendly record cards.
- Maintain readable contrast and visible focus indicators.
- Avoid autoplay audio/video.
- Optimise images and lazy-load below-the-fold media.

## 11. Content & Photography Rules

- Use only institute-approved logo, photos, testimonials, and statistics.
- Obtain permission before publishing student photographs or testimonials.
- Do not expose student names, contact details, results, or class lists on public pages.
- Keep course details editable through the admin panel.
- Use consistent image ratios for course cards.

## 12. Design Acceptance Checklist

- [ ] Public navigation works on desktop and mobile.
- [ ] Home page clearly separates academic and professional programmes.
- [ ] Agentic AI three-module pathway is easy to understand.
- [ ] Course cards lead to complete course detail pages.
- [ ] Enrolment CTA is visible and functional.
- [ ] Forms are readable and accessible.
- [ ] Student portal is visually distinct from the public website.
- [ ] Admin panel supports efficient daily management.
- [ ] Responsive layout works at mobile, tablet, and desktop widths.
- [ ] No placeholder claims, invented statistics, or unapproved images remain.
