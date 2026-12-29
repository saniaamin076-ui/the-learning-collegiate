# Technical Requirements Document (TRD)
## The Learning Collegiate — React, Node.js, Express.js & MongoDB

**Version:** 1.0  
**Architecture:** MERN-style full-stack application  
**Frontend:** React + Vite  
**Backend:** Node.js + Express.js  
**Database:** MongoDB

---

## 1. Technical Overview

Build a responsive single-page application for the public website, with protected portal and admin areas. The React frontend communicates with a REST API built with Express.js. MongoDB stores users, courses, admissions, content, and learning data.

### Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React | UI components and page rendering |
| Frontend tooling | Vite | Development server and production build |
| Routing | React Router | Public, student, and admin routes |
| Styling | CSS Modules / Tailwind CSS (choose one) | Responsive design system |
| API client | Fetch or Axios | Communicate with backend |
| Backend | Node.js | JavaScript runtime |
| API framework | Express.js | REST endpoints and middleware |
| Database | MongoDB | Persistent application data |
| ODM | Mongoose | MongoDB schemas and models |
| Authentication | Secure cookie session or JWT in HttpOnly cookie | User authentication |
| Validation | Zod / express-validator | Request validation |
| Password security | bcrypt | Password hashing |
| File storage | Cloudinary / S3-compatible storage | Images and learning files |
| Deployment | Frontend and API hosting + managed MongoDB | Production infrastructure |

Use one validation library consistently. Select the hosting and file-storage providers before deployment.

## 2. High-Level Architecture

```text
Browser
  |
  v
React + Vite Frontend
  |  Public pages
  |  Student portal
  |  Admin dashboard
  |
  | HTTPS / REST API
  v
Node.js + Express.js API
  | Authentication middleware
  | Role/permission middleware
  | Validation and business logic
  |
  v
MongoDB (Mongoose models)

External services (optional):
- File storage for course resources and images
- Email provider for account activation and password reset
- Online meeting provider for live-class links
```

## 3. Suggested Project Structure

```text
the-learning-collegiate/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       │   ├── public/
│       │   ├── student/
│       │   └── admin/
│       ├── routes/
│       ├── services/
│       ├── context/
│       ├── hooks/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── PRD.md
│   ├── TRD.md
│   ├── agent.md
│   └── design.md
└── README.md
```

## 4. Main Database Collections

### User
- `_id`
- `fullName`
- `email` (unique where supplied)
- `phone`
- `passwordHash`
- `role`: `super_admin`, `admin`, `teacher`, `student`
- `status`: `pending`, `active`, `suspended`
- `studentProfile` (optional reference/details)
- `lastLoginAt`
- `createdAt`, `updatedAt`

### StudentProfile
- `userId`
- `studentCode` (unique)
- `guardianName` (where applicable)
- `enrolmentId`
- `enrolledProgrammes[]`
- `assignedClassIds[]`
- `admissionDate`
- `status`

### Course
- `title`
- `slug`
- `category`: `academic`, `professional`
- `description`
- ` 대상Audience` (replace with `targetAudience` in implementation)
- `subjects[]`
- `duration`
- `fee` (optional)
- `modules[]`
- `isPublished`
- `createdAt`, `updatedAt`

### AdmissionEnquiry
- `studentName`
- `guardianName`
- `phone`
- `email`
- `courseId`
- `message`
- `status`
- `adminNotes`
- `createdAt`, `updatedAt`

### ClassGroup
- `name`
- `courseId`
- `teacherIds[]`
- `schedule`
- `studentIds[]`
- `meetingLink`
- `isActive`

### LearningResource
- `title`
- `description`
- `resourceType`: `document`, `video`, `link`
- `resourceUrl`
- `courseId`
- `classGroupId`
- `uploadedBy`
- `visibility`
- `createdAt`

### Announcement / Event
- `title`
- `body`
- `category`
- `startAt` (event only)
- `endAt` (event only)
- `isPublished`
- `createdBy`

### ModuleProgress (phase 2 or if required in MVP)
- `studentId`
- `courseId`
- `moduleId`
- `status`
- `completedAt`
- `approvedBy`

Use references and indexes appropriately. Do not store raw passwords. Avoid storing unnecessary personal information.

## 5. API Design

Base path: `/api/v1`

### Public
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/courses` | List published courses |
| GET | `/courses/:slug` | Course details |
| GET | `/announcements` | Published announcements |
| GET | `/events` | Published events |
| POST | `/admissions` | Submit enquiry/application |
| POST | `/contact` | Submit contact enquiry |

### Authentication
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Sign in |
| POST | `/auth/logout` | Sign out |
| POST | `/auth/activate` | Complete account activation |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Set a new password |
| GET | `/auth/me` | Current authenticated user |

### Admin (protected)
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/dashboard` | Dashboard metrics |
| GET | `/admin/admissions` | List and filter enquiries |
| PATCH | `/admin/admissions/:id/status` | Update enquiry status |
| POST | `/admin/students` | Create/activate student |
| GET | `/admin/students` | List students |
| PATCH | `/admin/students/:id` | Update student |
| CRUD | `/admin/courses` | Manage courses |
| CRUD | `/admin/classes` | Manage class groups |
| CRUD | `/admin/resources` | Manage learning resources |
| CRUD | `/admin/announcements` | Manage announcements |
| CRUD | `/admin/events` | Manage events |
| CRUD | `/admin/pages` | Manage editable page content |

### Student (protected)
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/student/dashboard` | Student overview |
| GET | `/student/courses` | Assigned courses |
| GET | `/student/classes` | Assigned class groups |
| GET | `/student/resources` | Authorised learning material |
| GET | `/student/announcements` | Relevant announcements |
| GET | `/student/profile` | Student profile |

All student endpoints must derive the student identity from the authenticated session, not trust a student ID supplied by the browser.

## 6. Admission-to-Account Workflow

1. Public visitor submits the admission form.
2. API validates and stores the enquiry as `new`.
3. Admin reviews and updates status.
4. Admin approves the admission.
5. Admin creates the student record and assigns the class/course.
6. Backend creates an account in `pending` or `active` state.
7. Send a time-limited, single-use account activation link through a configured email channel (or use a supervised in-person activation process if email is unavailable).
8. Student sets their own password.
9. Student signs in and sees only assigned classes, resources, and announcements.

Do not send permanent passwords in plain text or expose them in admin logs.

## 7. Security Requirements

- Hash passwords with bcrypt using an appropriate work factor.
- Use HTTPS in production.
- Prefer secure, HttpOnly, SameSite cookies for authentication.
- Protect state-changing cookie-authenticated routes against CSRF.
- Apply role-based authorisation on the server for every protected route.
- Validate and sanitise all request data.
- Rate-limit login, password reset, and public form endpoints.
- Use secure headers (for example, Helmet).
- Restrict CORS to approved frontend origins.
- Keep secrets in environment variables.
- Never commit `.env` files.
- Limit file types and sizes; verify uploads server-side.
- Prevent students from accessing another student's records by changing URL IDs.
- Record important admin actions in an audit log.
- Back up MongoDB and test restoration.
- Use generic login errors to reduce account enumeration.

## 8. Environment Variables

Example names only; actual secrets must be generated securely:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=
CLIENT_ORIGIN=http://localhost:5173
SESSION_SECRET=
JWT_SECRET=
EMAIL_PROVIDER_API_KEY=
FILE_STORAGE_CLOUD_NAME=
FILE_STORAGE_API_KEY=
FILE_STORAGE_API_SECRET=
```

Do not put backend secrets in Vite variables prefixed with `VITE_`; those are exposed to the browser.

## 9. Frontend Route Plan

```text
/                         Home
/about                    About
/academics                Academic classes
/professional-courses     Professional courses
/courses/:slug            Course details
/admissions               Admission form
/contact                  Contact
/login                    Login
/student                  Student dashboard (protected)
/student/courses          My courses
/student/resources        Learning resources
/student/schedule         Class schedule
/admin                    Admin dashboard (admin protected)
/admin/admissions         Enquiries and admissions
/admin/students           Student management
/admin/courses            Course management
/admin/classes            Class management
/admin/content            Website content
/admin/settings           Settings
```

## 10. Quality Assurance

- Unit tests for validation and business rules.
- API integration tests for authentication, admissions, and access control.
- Frontend tests for forms and protected routes.
- Manual responsive checks on mobile, tablet, and desktop.
- Verify student A cannot access student B's records.
- Verify unpublished courses do not appear publicly.
- Verify suspended accounts cannot sign in.
- Verify password activation/reset links expire and cannot be reused.
- Test backup and recovery before launch.

## 11. Deployment Plan

1. Create separate development and production environments.
2. Deploy React/Vite frontend to a static hosting platform.
3. Deploy Express API to a Node-compatible hosting platform.
4. Use managed MongoDB with network access restrictions.
5. Configure production environment variables and HTTPS.
6. Configure email and file-storage providers.
7. Add domain, monitoring, backups, and error logging.
8. Run a pre-launch security and acceptance checklist.

## 12. Implementation Milestones

1. Repository setup, UI foundation, and database connection.
2. Public pages and dynamic course content.
3. Admission/contact forms and admin enquiry workflow.
4. Authentication, student creation, and role permissions.
5. Student portal, resources, and class schedules.
6. Admin content management and announcements.
7. Testing, security review, deployment, and handover.
