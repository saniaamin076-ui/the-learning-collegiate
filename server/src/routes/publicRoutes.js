const express = require('express');
const publicController = require('../controllers/publicController');
const { publicFormLimiter, assistantLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/courses', publicController.listCourses);
router.get('/courses/:slug', publicController.getCourseBySlug);
router.get('/announcements', publicController.listAnnouncements);
router.get('/events', publicController.listEvents);
router.get('/content/:key', publicController.getPageContent);
router.post('/admissions', publicFormLimiter, publicController.submitAdmission);
router.post('/contact', publicFormLimiter, publicController.submitContact);
router.get('/assistant/status', publicController.getAssistantStatus);
router.post('/assistant/chat', assistantLimiter, publicController.chatWithAssistant);

module.exports = router;
