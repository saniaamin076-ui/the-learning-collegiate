const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(requireAuth, requireRole('admin', 'super_admin'));

router.get('/dashboard', adminController.getDashboard);

// Enquiries & Admissions
router.get('/admissions', adminController.listAdmissions);
router.patch('/admissions/:id/status', adminController.updateAdmissionStatus);
router.post('/admissions/:id/approve-student', adminController.approveAndCreateStudent);

// Contact enquiries
router.get('/contacts', adminController.listContactEnquiries);
router.patch('/contacts/:id/status', adminController.updateContactStatus);

// Students & Progress
router.get('/students', adminController.listStudents);
router.post('/students', adminController.createStudent);
router.patch('/students/:id', adminController.updateStudent);
router.post('/students/:id/activation-link', adminController.regenerateActivationLink);
router.get('/students/:id/progress', adminController.getStudentProgress);
router.put('/students/progress', adminController.updateModuleProgress);

// Courses
router.get('/courses', adminController.listCourses);
router.post('/courses', adminController.createCourse);
router.put('/courses/:id', adminController.updateCourse);
router.delete('/courses/:id', adminController.deleteCourse);

// Class Groups
router.get('/classes', adminController.listClasses);
router.post('/classes', adminController.createClass);
router.put('/classes/:id', adminController.updateClass);
router.delete('/classes/:id', adminController.deleteClass);

// Learning Resources & Uploads
router.get('/resources', adminController.listResources);
router.post('/resources', adminController.createResource);
router.delete('/resources/:id', adminController.deleteResource);
router.post('/upload', upload.single('file'), adminController.uploadFile);

// Announcements & Events
router.get('/announcements', adminController.listAnnouncements);
router.post('/announcements', adminController.createAnnouncement);
router.put('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

router.get('/events', adminController.listEvents);
router.post('/events', adminController.createEvent);
router.put('/events/:id', adminController.updateEvent);
router.delete('/events/:id', adminController.deleteEvent);

// Website Content
router.get('/pages', adminController.listPages);
router.put('/pages/:key', adminController.updatePage);

// Assistant Metrics & Audit Logs
router.get('/assistant/metrics', adminController.getAssistantMetrics);
router.post('/assistant/logs/:id/report', adminController.reportAssistantIssue);
router.get('/audit-logs', adminController.listAuditLogs);

// Staff Accounts (Super Admin only)
router.get('/staff', requireRole('super_admin'), adminController.listStaffUsers);
router.post('/staff', requireRole('super_admin'), adminController.createStaffUser);

module.exports = router;
