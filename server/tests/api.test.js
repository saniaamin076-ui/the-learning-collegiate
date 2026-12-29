import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.ALLOW_IN_MEMORY_DB = 'true';

const { connectDB, disconnectDB } = require('../src/config/db');
const { seedDatabase } = require('../src/services/seedService');
const { createApp } = require('../src/app');
const Course = require('../src/models/Course');
const User = require('../src/models/User');

let app;

function extractCookieValue(setCookieHeaders, name) {
  if (!setCookieHeaders) return '';
  const list = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  for (const raw of list) {
    const match = raw.match(new RegExp(`${name}=([^;]+)`));
    if (match) return match[1];
  }
  return '';
}

describe('The Learning Collegiate API — Security, Admissions & Portals', () => {
  beforeAll(async () => {
    await connectDB();
    await seedDatabase();
    app = createApp();
  }, 120000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('publishes academic and professional courses and hides unpublished courses', async () => {
    await Course.create({
      title: 'Draft Secret Course',
      slug: 'draft-secret-course',
      category: 'professional',
      description: 'Should not appear publicly',
      isPublished: false,
    });

    const listRes = await request(app).get('/api/v1/courses');
    expect(listRes.status).toBe(200);
    const slugs = listRes.body.courses.map((c) => c.slug);
    expect(slugs).toContain('agentic-ai');
    expect(slugs).toContain('classes-11-12');
    expect(slugs).not.toContain('draft-secret-course');

    const draftRes = await request(app).get('/api/v1/courses/draft-secret-course');
    expect(draftRes.status).toBe(404);
  });

  it('validates and stores public admission enquiries and enforces admin-only access', async () => {
    const agentic = await Course.findOne({ slug: 'agentic-ai' });

    const invalidRes = await request(app).post('/api/v1/admissions').send({
      studentName: 'Test Visitor',
      phone: '03001234567',
      courseId: String(agentic._id),
      privacyConsent: false,
    });
    expect(invalidRes.status).toBe(400);

    const validRes = await request(app).post('/api/v1/admissions').send({
      studentName: 'Zainab Raza',
      guardianName: 'Raza Khan',
      phone: '+92-300-9876543',
      email: 'zainab.raza@example.com',
      courseId: String(agentic._id),
      previousEducation: 'BS Computer Science',
      message: 'Applying for Agentic AI',
      privacyConsent: true,
    });

    expect(validRes.status).toBe(201);
    expect(validRes.body.referenceCode).toMatch(/^ENQ-/);

    const unauthAdmin = await request(app).get('/api/v1/admin/admissions');
    expect(unauthAdmin.status).toBe(401);
  });

  it('supports full admin approval -> single-use activation -> student login -> CSRF protection', async () => {
    const adminAgent = request.agent(app);
    const loginRes = await adminAgent.post('/api/v1/auth/login').send({
      email: 'admin@learningcollegiate.edu.pk',
      password: 'Admin#2026!',
    });
    expect(loginRes.status).toBe(200);
    const csrfToken = loginRes.body.csrfToken;
    expect(csrfToken).toBeTruthy();

    // CSRF rejection when header is omitted on cookie-authenticated mutation
    const missingCsrfRes = await adminAgent.post('/api/v1/admin/announcements').send({
      title: 'Blocked without CSRF',
      body: 'Should fail',
      category: 'general',
      audience: 'public',
    });
    expect(missingCsrfRes.status).toBe(403);

    // Find Zainab's enquiry
    const enquiriesRes = await adminAgent.get('/api/v1/admin/admissions?search=Zainab');
    expect(enquiriesRes.status).toBe(200);
    const enquiry = enquiriesRes.body.enquiries.find((e) => e.studentName === 'Zainab Raza');
    expect(enquiry).toBeTruthy();

    // Approve & create pending student account
    const approveRes = await adminAgent
      .post(`/api/v1/admin/admissions/${enquiry._id}/approve-student`)
      .set('x-csrf-token', csrfToken)
      .send({
        email: 'zainab.raza@example.com',
        classGroupIds: [],
      });
    expect(approveRes.status).toBe(201);
    expect(approveRes.body.activationToken).toBeTruthy();
    expect(approveRes.body.student.profile.studentCode).toMatch(/^TLC-/);

    const rawToken = approveRes.body.activationToken;

    // Pending student cannot log in before activation
    const preActivateLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'zainab.raza@example.com',
      password: 'NewPassword#2026',
    });
    expect(preActivateLogin.status).toBe(401);

    // Activate account with token
    const activateRes = await request(app).post('/api/v1/auth/activate').send({
      token: rawToken,
      password: 'NewPassword#2026',
    });
    expect(activateRes.status).toBe(200);

    // Token cannot be reused
    const reuseRes = await request(app).post('/api/v1/auth/activate').send({
      token: rawToken,
      password: 'AnotherPassword#2026',
    });
    expect(reuseRes.status).toBe(400);

    // Newly activated student can sign in, but cannot access admin routes
    const studentAgent = request.agent(app);
    const studentLogin = await studentAgent.post('/api/v1/auth/login').send({
      email: 'zainab.raza@example.com',
      password: 'NewPassword#2026',
    });
    expect(studentLogin.status).toBe(200);
    expect(studentLogin.body.user.role).toBe('student');

    const forbiddenAdmin = await studentAgent.get('/api/v1/admin/dashboard');
    expect(forbiddenAdmin.status).toBe(403);
  });

  it('enforces student A vs student B resource isolation and blocks suspended accounts', async () => {
    // Student 1 (Sara Ahmed: enrolled in Agentic AI & Classes 11-12 CS)
    const student1Agent = request.agent(app);
    const s1Login = await student1Agent.post('/api/v1/auth/login').send({
      email: 'student@learningcollegiate.edu.pk',
      password: 'Student#2026!',
    });
    expect(s1Login.status).toBe(200);

    const s1Resources = await student1Agent.get('/api/v1/student/resources');
    expect(s1Resources.status).toBe(200);
    const s1Titles = s1Resources.body.resources.map((r) => r.title);
    expect(s1Titles).toContain('Module 1: Python & Prompting Handbook (PDF)');
    expect(s1Titles).not.toContain('CIT Spreadsheet & Office Lab Workbook');

    // Student 2 (Hamza Ali: enrolled in CIT)
    const student2Agent = request.agent(app);
    const s2Login = await student2Agent.post('/api/v1/auth/login').send({
      email: 'student2@learningcollegiate.edu.pk',
      password: 'Student2#2026!',
    });
    expect(s2Login.status).toBe(200);

    const s2Resources = await student2Agent.get('/api/v1/student/resources');
    expect(s2Resources.status).toBe(200);
    const s2Titles = s2Resources.body.resources.map((r) => r.title);
    expect(s2Titles).toContain('CIT Spreadsheet & Office Lab Workbook');
    expect(s2Titles).not.toContain('Module 1: Python & Prompting Handbook (PDF)');

    // Suspend student2 and verify they are blocked immediately & cannot sign in
    await User.findOneAndUpdate(
      { email: 'student2@learningcollegiate.edu.pk' },
      { status: 'suspended' }
    );

    const blockedAfterSuspend = await student2Agent.get('/api/v1/student/dashboard');
    expect(blockedAfterSuspend.status).toBe(403);

    const suspendedLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'student2@learningcollegiate.edu.pk',
      password: 'Student2#2026!',
    });
    expect(suspendedLogin.status).toBe(403);
  });

  it('follows agent.md boundaries for the Admissions Support Assistant', async () => {
    const aiRes = await request(app).post('/api/v1/assistant/chat').send({
      message: 'Tell me about the Agentic AI modules and certificate',
    });
    expect(aiRes.status).toBe(200);
    expect(aiRes.body.outcome).toBe('answered');
    expect(aiRes.body.reply).toContain('three modules');
    expect(aiRes.body.reply).toContain('four months');
    expect(aiRes.body.reply).toContain('duration alone does not guarantee');

    const escalateRes = await request(app).post('/api/v1/assistant/chat').send({
      message: 'Here is my OTP password and I want a fee discount guarantee',
    });
    expect(escalateRes.status).toBe(200);
    expect(escalateRes.body.outcome).toBe('escalated');
  });
});
