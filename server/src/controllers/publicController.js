const Course = require('../models/Course');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const PageContent = require('../models/PageContent');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ContactEnquiry = require('../models/ContactEnquiry');
const { generateReferenceCode } = require('../utils/tokens');
const {
    admissionEnquirySchema,
    contactEnquirySchema,
    assistantChatSchema,
} = require('../validators/schemas');
const { handleAssistantMessage } = require('../services/assistantService');

function sanitizePublicCourse(course) {
    const obj = course.toObject ? course.toObject() : { ...course };
    if (!obj.showFeeAndSchedule) {
        obj.fee = '';
        obj.schedule = '';
    }
    return obj;
}

async function listCourses(req, res, next) {
    try {
        const filter = { isPublished: true };
        if (req.query.category && ['academic', 'professional'].includes(req.query.category)) {
            filter.category = req.query.category;
        }
        if (req.query.featured === 'true') {
            filter.isFeatured = true;
        }

        const courses = await Course.find(filter).sort({ displayOrder: 1, title: 1 }).lean();
        res.json({ courses: courses.map(sanitizePublicCourse) });
    } catch (err) {
        next(err);
    }
}

async function getCourseBySlug(req, res, next) {
    try {
        const course = await Course.findOne({
            slug: String(req.params.slug).toLowerCase(),
            isPublished: true,
        }).lean();

        if (!course) {
            return res.status(404).json({ error: 'Course not found.' });
        }

        res.json({ course: sanitizePublicCourse(course) });
    } catch (err) {
        next(err);
    }
}

async function listAnnouncements(req, res, next) {
    try {
        const announcements = await Announcement.find({
            isPublished: true,
            audience: 'public',
        })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();
        res.json({ announcements });
    } catch (err) {
        next(err);
    }
}

async function listEvents(req, res, next) {
    try {
        const events = await Event.find({ isPublished: true })
            .sort({ startAt: 1 })
            .limit(20)
            .lean();
        res.json({ events });
    } catch (err) {
        next(err);
    }
}

async function getPageContent(req, res, next) {
    try {
        const allowedKeys = ['home', 'about', 'contact', 'policies', 'faqs'];
        const key = String(req.params.key);
        if (!allowedKeys.includes(key)) {
            return res.status(404).json({ error: 'Content page not found.' });
        }
        const content = await PageContent.findOne({ key }).lean();
        res.json({ content: content || { key, title: key, data: {} } });
    } catch (err) {
        next(err);
    }
}

async function submitAdmission(req, res, next) {
    try {
        const data = admissionEnquirySchema.parse(req.body);
        const course = await Course.findOne({ _id: data.courseId, isPublished: true });
        if (!course) {
            return res.status(400).json({ error: 'Selected course is not currently available.' });
        }

        const enquiry = await AdmissionEnquiry.create({
            referenceCode: generateReferenceCode('ENQ'),
            studentName: data.studentName,
            guardianName: data.guardianName || '',
            phone: data.phone,
            email: data.email || '',
            courseId: course._id,
            courseTitleSnapshot: course.title,
            studyGroup: data.studyGroup || '',
            previousEducation: data.previousEducation || '',
            message: data.message || '',
            privacyConsent: true,
            status: 'new',
        });

        res.status(201).json({
            message:
                'Your admission enquiry has been received. Our admissions team will review it and contact you.',
            referenceCode: enquiry.referenceCode,
            enquiry: {
                _id: enquiry._id,
                referenceCode: enquiry.referenceCode,
                studentName: enquiry.studentName,
                courseTitleSnapshot: enquiry.courseTitleSnapshot,
                status: enquiry.status,
                createdAt: enquiry.createdAt,
            },
        });
    } catch (err) {
        next(err);
    }
}

async function submitContact(req, res, next) {
    try {
        const data = contactEnquirySchema.parse(req.body);
        const enquiry = await ContactEnquiry.create({
            referenceCode: generateReferenceCode('CNT'),
            name: data.name,
            email: data.email || '',
            phone: data.phone,
            subject: data.subject || 'General Enquiry',
            message: data.message,
            status: 'new',
        });

        res.status(201).json({
            message: 'Thank you for contacting The Learning Collegiate. Our staff will respond soon.',
            referenceCode: enquiry.referenceCode,
        });
    } catch (err) {
        next(err);
    }
}

async function getAssistantStatus(_req, res, next) {
    try {
        const settingsDoc = await PageContent.findOne({ key: 'assistantSettings' }).lean();
        const settings = settingsDoc?.data || {
            enabled: true,
            assistantName: 'Admissions Support Assistant',
            welcomeMessage: 'Ask me about courses, classes, or how to submit an enquiry.',
        };
        res.json(settings);
    } catch (err) {
        next(err);
    }
}

async function chatWithAssistant(req, res, next) {
    try {
        const data = assistantChatSchema.parse(req.body);
        const response = await handleAssistantMessage(data);
        res.json(response);
    } catch (err) {
        next(err);
    }
}

module.exports = {
    listCourses,
    getCourseBySlug,
    listAnnouncements,
    listEvents,
    getPageContent,
    submitAdmission,
    submitContact,
    getAssistantStatus,
    chatWithAssistant,
};

