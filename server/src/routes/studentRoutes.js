const express = require('express');
const studentController = require('../controllers/studentController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('student'));

router.get('/dashboard', studentController.getDashboard);
router.get('/courses', studentController.getCourses);
router.get('/classes', studentController.getClasses);
router.get('/resources', studentController.getResources);
router.get('/announcements', studentController.getAnnouncements);
router.get('/profile', studentController.getProfile);
router.patch('/profile', studentController.updateProfile);

module.exports = router;

