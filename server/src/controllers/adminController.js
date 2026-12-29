const bcrypt = require('bcryptjs');
const env = require('../config/env');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Course = require('../models/Course');
const ClassGroup = require('../models/ClassGroup');
const LearningResource = require('../models/LearningResource');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ContactEnquiry = require('../models/ContactEnquiry');
const ModuleProgress = require('../models/ModuleProgress');
const PageContent = require('../models/PageContent');
const AuditLog = require('../models/AuditLog');
const AssistantInteraction = require('../models/AssistantInteraction');
const { recordAudit } = require('../services/auditService');
const { generateSecureToken, hashToken, generateStudentCodeCandidate } = require('../utils/tokens');
const {
  admissionStatusUpdateSchema,
  approveEnquiryStudentSchema,
  createStudentSchema,
  updateStudentSchema,
  courseSchema,
  classGroupSchema,
  learningResourceSchema,
  announcementSchema,
  eventSchema,
  moduleProgressUpdateSchema,
  adminUserCreateSchema,
} = require('../validators/schemas');

async function generateUniqueStudentCode() {
  for (let i = 0; i < 10; i++) {
    const candidate = generateStudentCodeCandidate();
    const existing = await StudentProfile.exists({ studentCode: candidate });
    if (!existing) return candidate;
  }
  throw new Error('Could not generate a unique student code.');
}

async function getDashboard(req, res, next) {
  try {
    const [
      newEnquiries,
      pendingAdmissions,
      activeStudents,
      publishedCourses,
      activeClasses,
      recentAudits,
      recentEnquiries,
    ] = await Promise.all([
      AdmissionEnquiry.countDocuments({ status: 'new' }),
      AdmissionEnquiry.countDocuments({ status: { $in: ['new', 'contacted', 'under_review'] } }),
      User.countDocuments({ role: 'student', status: 'active' }),
      Course.countDocuments({ isPublished: true }),
      ClassGroup.countDocuments({ isActive: true }),
      AuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
      AdmissionEnquiry.find()
        .populate('courseId', 'title slug')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.json({
      metrics: {
        newEnquiries,
        pendingAdmissions,
        activeStudents,
        publishedCourses,
        activeClasses,
      },
      recentAudits,
      recentEnquiries,
    });
  } catch (err) {
    next(err);
  }
}

async function listAdmissions(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { studentName: regex },
        { phone: regex },
        { email: regex },
        { referenceCode: regex },
        { courseTitleSnapshot: regex },
      ];
    }

    const skip = (Math.max(1, Number(page)) - 1) * Math.min(50, Number(limit));
    const pageSize = Math.min(50, Number(limit));

    const [enquiries, total] = await Promise.all([
      AdmissionEnquiry.find(filter)
        .populate('courseId', 'title slug category')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      AdmissionEnquiry.countDocuments(filter),
    ]);

    res.json({ enquiries, total, page: Number(page), pages: Math.ceil(total / pageSize) || 1 });
  } catch (err) {
    next(err);
  }
}

async function updateAdmissionStatus(req, res, next) {
  try {
    const data = admissionStatusUpdateSchema.parse(req.body);
    const enquiry = await AdmissionEnquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ error: 'Admission enquiry not found.' });
    }

    const previousStatus = enquiry.status;
    enquiry.status = data.status;
    if (data.adminNotes !== undefined) enquiry.adminNotes = data.adminNotes;
    enquiry.reviewedBy = req.user._id;
    await enquiry.save();

    await recordAudit({
      req,
      action: 'admission.status_updated',
      targetType: 'AdmissionEnquiry',
      targetId: enquiry._id,
      details: { previousStatus, newStatus: data.status, referenceCode: enquiry.referenceCode },
    });

    res.json({ enquiry });
  } catch (err) {
    next(err);
  }
}

async function approveAndCreateStudent(req, res, next) {
  try {
    const data = approveEnquiryStudentSchema.parse(req.body);
    const enquiry = await AdmissionEnquiry.findById(req.params.id).populate('courseId');
    if (!enquiry) {
      return res.status(404).json({ error: 'Admission enquiry not found.' });
    }

    const normalizedEmail = data.email.toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        error: 'A user account with this email already exists. Manage them in Students instead.',
      });
    }

    const rawToken = generateSecureToken();
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const user = await User.create({
      fullName: enquiry.studentName,
      email: normalizedEmail,
      phone: enquiry.phone,
      role: 'student',
      status: 'pending',
      activationTokenHash: tokenHash,
      activationExpiresAt: expiresAt,
    });

    const studentCode = await generateUniqueStudentCode();
    const enrolledProgrammes = enquiry.courseId ? [enquiry.courseId._id] : [];

    const profile = await StudentProfile.create({
      userId: user._id,
      studentCode,
      guardianName: enquiry.guardianName,
      previousEducation: enquiry.previousEducation,
      enrolmentId: enquiry._id,
      enrolledProgrammes,
      assignedClassIds: data.classGroupIds,
      status: 'pending',
    });

    if (data.classGroupIds.length > 0) {
      await ClassGroup.updateMany(
        { _id: { $in: data.classGroupIds } },
        { $addToSet: { studentIds: user._id } }
      );
    }

    if (enquiry.courseId?.modules?.length > 0) {
      const progressRows = enquiry.courseId.modules.map((mod) => ({
        studentId: user._id,
        courseId: enquiry.courseId._id,
        moduleId: mod._id,
        status: 'not_started',
        assessmentPassed: false,
      }));
      await ModuleProgress.insertMany(progressRows);
    }

    enquiry.status = 'enrolled';
    enquiry.email = normalizedEmail;
    enquiry.linkedStudentUserId = user._id;
    enquiry.reviewedBy = req.user._id;
    if (data.adminNotes !== undefined) enquiry.adminNotes = data.adminNotes;
    await enquiry.save();

    await recordAudit({
      req,
      action: 'admission.approved_and_student_created',
      targetType: 'StudentProfile',
      targetId: profile._id,
      details: {
        referenceCode: enquiry.referenceCode,
        studentCode,
        email: normalizedEmail,
      },
    });

    const activationLink = `${env.clientOrigin}/activate?token=${rawToken}`;

    res.status(201).json({
      message: 'Admission approved and pending student account created.',
      student: {
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
        },
        profile,
      },
      activationLink,
      activationToken: rawToken,
    });
  } catch (err) {
    next(err);
  }
}

async function listStudents(req, res, next) {
  try {
    const { search, status } = req.query;
    const userFilter = { role: 'student' };
    if (status && status !== 'all') userFilter.status = status;
    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      userFilter.$or = [{ fullName: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(userFilter)
      .select('-passwordHash -activationTokenHash -resetTokenHash')
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((u) => u._id);
    const profiles = await StudentProfile.find({ userId: { $in: userIds } })
      .populate('enrolledProgrammes', 'title slug')
      .populate('assignedClassIds', 'name schedule')
      .lean();

    const profileMap = Object.fromEntries(profiles.map((p) => [String(p.userId), p]));
    const students = users.map((u) => ({
      ...u,
      profile: profileMap[String(u._id)] || null,
    }));

    res.json({ students });
  } catch (err) {
    next(err);
  }
}

async function createStudent(req, res, next) {
  try {
    const data = createStudentSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }

    const rawToken = generateSecureToken();
    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      role: 'student',
      status: 'pending',
      activationTokenHash: hashToken(rawToken),
      activationExpiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    });

    const studentCode = await generateUniqueStudentCode();
    const profile = await StudentProfile.create({
      userId: user._id,
      studentCode,
      guardianName: data.guardianName,
      previousEducation: data.previousEducation,
      enrolledProgrammes: data.enrolledProgrammes,
      assignedClassIds: data.assignedClassIds,
      enrolmentId: data.enrolmentId || null,
      status: 'pending',
    });

    if (data.assignedClassIds.length > 0) {
      await ClassGroup.updateMany(
        { _id: { $in: data.assignedClassIds } },
        { $addToSet: { studentIds: user._id } }
      );
    }

    await recordAudit({
      req,
      action: 'student.created',
      targetType: 'User',
      targetId: user._id,
      details: { studentCode, email: user.email },
    });

    res.status(201).json({
      student: {
        ...user.toObject(),
        passwordHash: undefined,
        activationTokenHash: undefined,
        profile,
      },
      activationLink: `${env.clientOrigin}/activate?token=${rawToken}`,
      activationToken: rawToken,
    });
  } catch (err) {
    next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const data = updateStudentSchema.parse(req.body);
    const user = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!user) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    if (data.fullName !== undefined) user.fullName = data.fullName;
    if (data.phone !== undefined) user.phone = data.phone;
    if (data.status !== undefined) user.status = data.status;
    await user.save();

    const profileUpdates = {};
    if (data.guardianName !== undefined) profileUpdates.guardianName = data.guardianName;
    if (data.status !== undefined) profileUpdates.status = data.status;
    if (data.enrolledProgrammes !== undefined) {
      profileUpdates.enrolledProgrammes = data.enrolledProgrammes;
    }
    if (data.assignedClassIds !== undefined) {
      profileUpdates.assignedClassIds = data.assignedClassIds;
      await ClassGroup.updateMany({ studentIds: user._id }, { $pull: { studentIds: user._id } });
      if (data.assignedClassIds.length > 0) {
        await ClassGroup.updateMany(
          { _id: { $in: data.assignedClassIds } },
          { $addToSet: { studentIds: user._id } }
        );
      }
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: user._id },
      profileUpdates,
      { returnDocument: 'after' }
    )
      .populate('enrolledProgrammes', 'title slug')
      .populate('assignedClassIds', 'name schedule')
      .lean();

    await recordAudit({
      req,
      action: 'student.updated',
      targetType: 'User',
      targetId: user._id,
      details: data,
    });

    res.json({
      student: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        status: user.status,
        profile,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function regenerateActivationLink(req, res, next) {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!user) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    const rawToken = generateSecureToken();
    user.activationTokenHash = hashToken(rawToken);
    user.activationExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    if (user.status === 'suspended') {
      return res.status(400).json({ error: 'Reactivate suspended student before issuing link.' });
    }
    await user.save();

    await recordAudit({
      req,
      action: 'student.activation_link_issued',
      targetType: 'User',
      targetId: user._id,
    });

    res.json({
      activationLink: `${env.clientOrigin}/activate?token=${rawToken}`,
      activationToken: rawToken,
    });
  } catch (err) {
    next(err);
  }
}

async function getStudentProgress(req, res, next) {
  try {
    const [profile, progress] = await Promise.all([
      StudentProfile.findOne({ userId: req.params.id })
        .populate('enrolledProgrammes', 'title slug modules certificateInfo')
        .lean(),
      ModuleProgress.find({ studentId: req.params.id }).lean(),
    ]);

    if (!profile) {
      return res.status(404).json({ error: 'Student profile not found.' });
    }

    res.json({ profile, progress });
  } catch (err) {
    next(err);
  }
}

async function updateModuleProgress(req, res, next) {
  try {
    const data = moduleProgressUpdateSchema.parse(req.body);
    const update = {
      status: data.status,
      assessmentPassed: data.assessmentPassed,
      notes: data.notes,
      approvedBy: req.user._id,
      completedAt: data.status === 'completed' ? new Date() : null,
    };

    const record = await ModuleProgress.findOneAndUpdate(
      {
        studentId: data.studentId,
        courseId: data.courseId,
        moduleId: data.moduleId,
      },
      update,
      { upsert: true, returnDocument: 'after' }
    );

    const course = await Course.findById(data.courseId).lean();
    const allProgress = await ModuleProgress.find({
      studentId: data.studentId,
      courseId: data.courseId,
    }).lean();

    const requiredModuleCount = course?.modules?.length || 0;
    const completedPassedCount = allProgress.filter(
      (p) => p.status === 'completed' && p.assessmentPassed === true
    ).length;
    const eligibleForCertificate =
      requiredModuleCount > 0 && completedPassedCount >= requiredModuleCount;

    await recordAudit({
      req,
      action: 'student.module_progress_updated',
      targetType: 'ModuleProgress',
      targetId: record._id,
      details: {
        studentId: data.studentId,
        courseId: data.courseId,
        status: data.status,
        assessmentPassed: data.assessmentPassed,
        eligibleForCertificate,
      },
    });

    res.json({ record, eligibleForCertificate });
  } catch (err) {
    next(err);
  }
}

async function listCourses(_req, res, next) {
  try {
    const courses = await Course.find().sort({ displayOrder: 1, title: 1 }).lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

async function createCourse(req, res, next) {
  try {
    const data = courseSchema.parse(req.body);
    const course = await Course.create(data);
    await recordAudit({
      req,
      action: 'course.created',
      targetType: 'Course',
      targetId: course._id,
      details: { title: course.title, slug: course.slug },
    });
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
}

async function updateCourse(req, res, next) {
  try {
    const data = courseSchema.parse(req.body);
    const course = await Course.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after' });
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    await recordAudit({
      req,
      action: 'course.updated',
      targetType: 'Course',
      targetId: course._id,
      details: { title: course.title, isPublished: course.isPublished },
    });
    res.json({ course });
  } catch (err) {
    next(err);
  }
}

async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    await recordAudit({
      req,
      action: 'course.deleted',
      targetType: 'Course',
      targetId: req.params.id,
      details: { title: course.title },
    });
    res.json({ message: 'Course deleted.' });
  } catch (err) {
    next(err);
  }
}

async function listClasses(_req, res, next) {
  try {
    const classes = await ClassGroup.find()
      .populate('courseId', 'title slug')
      .populate('teacherIds', 'fullName email')
      .populate('studentIds', 'fullName email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ classes });
  } catch (err) {
    next(err);
  }
}

async function createClass(req, res, next) {
  try {
    const data = classGroupSchema.parse(req.body);
    const classGroup = await ClassGroup.create(data);
    if (data.studentIds.length > 0) {
      await StudentProfile.updateMany(
        { userId: { $in: data.studentIds } },
        { $addToSet: { assignedClassIds: classGroup._id } }
      );
    }
    await recordAudit({
      req,
      action: 'class_group.created',
      targetType: 'ClassGroup',
      targetId: classGroup._id,
      details: { name: classGroup.name },
    });
    res.status(201).json({ classGroup });
  } catch (err) {
    next(err);
  }
}

async function updateClass(req, res, next) {
  try {
    const data = classGroupSchema.parse(req.body);
    const classGroup = await ClassGroup.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after' });
    if (!classGroup) {
      return res.status(404).json({ error: 'Class group not found.' });
    }
    await StudentProfile.updateMany(
      { assignedClassIds: classGroup._id, userId: { $nin: data.studentIds } },
      { $pull: { assignedClassIds: classGroup._id } }
    );
    if (data.studentIds.length > 0) {
      await StudentProfile.updateMany(
        { userId: { $in: data.studentIds } },
        { $addToSet: { assignedClassIds: classGroup._id } }
      );
    }
    await recordAudit({
      req,
      action: 'class_group.updated',
      targetType: 'ClassGroup',
      targetId: classGroup._id,
      details: { name: classGroup.name },
    });
    res.json({ classGroup });
  } catch (err) {
    next(err);
  }
}

async function deleteClass(req, res, next) {
  try {
    const classGroup = await ClassGroup.findByIdAndDelete(req.params.id);
    if (!classGroup) {
      return res.status(404).json({ error: 'Class group not found.' });
    }
    await StudentProfile.updateMany(
      { assignedClassIds: classGroup._id },
      { $pull: { assignedClassIds: classGroup._id } }
    );
    await recordAudit({
      req,
      action: 'class_group.deleted',
      targetType: 'ClassGroup',
      targetId: req.params.id,
      details: { name: classGroup.name },
    });
    res.json({ message: 'Class group deleted.' });
  } catch (err) {
    next(err);
  }
}

async function listResources(_req, res, next) {
  try {
    const resources = await LearningResource.find()
      .populate('courseId', 'title slug')
      .populate('classGroupId', 'name')
      .populate('uploadedBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ resources });
  } catch (err) {
    next(err);
  }
}

async function createResource(req, res, next) {
  try {
    const data = learningResourceSchema.parse(req.body);
    const resource = await LearningResource.create({
      ...data,
      classGroupId: data.classGroupId || null,
      uploadedBy: req.user._id,
    });
    await recordAudit({
      req,
      action: 'resource.created',
      targetType: 'LearningResource',
      targetId: resource._id,
      details: { title: resource.title, visibility: resource.visibility },
    });
    res.status(201).json({ resource });
  } catch (err) {
    next(err);
  }
}

async function deleteResource(req, res, next) {
  try {
    const resource = await LearningResource.findByIdAndDelete(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Learning resource not found.' });
    }
    await recordAudit({
      req,
      action: 'resource.deleted',
      targetType: 'LearningResource',
      targetId: req.params.id,
      details: { title: resource.title },
    });
    res.json({ message: 'Resource deleted.' });
  } catch (err) {
    next(err);
  }
}

async function uploadFile(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({
    fileUrl,
    fileName: req.file.originalname,
    size: req.file.size,
  });
}

async function listAnnouncements(_req, res, next) {
  try {
    const announcements = await Announcement.find()
      .populate('courseId', 'title')
      .populate('classGroupId', 'name')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ announcements });
  } catch (err) {
    next(err);
  }
}

async function createAnnouncement(req, res, next) {
  try {
    const data = announcementSchema.parse(req.body);
    const announcement = await Announcement.create({
      ...data,
      courseId: data.courseId || null,
      classGroupId: data.classGroupId || null,
      createdBy: req.user._id,
    });
    await recordAudit({
      req,
      action: 'announcement.created',
      targetType: 'Announcement',
      targetId: announcement._id,
      details: { title: announcement.title },
    });
    res.status(201).json({ announcement });
  } catch (err) {
    next(err);
  }
}

async function updateAnnouncement(req, res, next) {
  try {
    const data = announcementSchema.parse(req.body);
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      {
        ...data,
        courseId: data.courseId || null,
        classGroupId: data.classGroupId || null,
      },
      { returnDocument: 'after' }
    );
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    await recordAudit({
      req,
      action: 'announcement.updated',
      targetType: 'Announcement',
      targetId: announcement._id,
      details: { title: announcement.title, isPublished: announcement.isPublished },
    });
    res.json({ announcement });
  } catch (err) {
    next(err);
  }
}

async function deleteAnnouncement(req, res, next) {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    await recordAudit({
      req,
      action: 'announcement.deleted',
      targetType: 'Announcement',
      targetId: req.params.id,
    });
    res.json({ message: 'Announcement deleted.' });
  } catch (err) {
    next(err);
  }
}

async function listEvents(_req, res, next) {
  try {
    const events = await Event.find().sort({ startAt: 1 }).lean();
    res.json({ events });
  } catch (err) {
    next(err);
  }
}

async function createEvent(req, res, next) {
  try {
    const data = eventSchema.parse(req.body);
    const event = await Event.create({
      ...data,
      startAt: new Date(data.startAt),
      endAt: data.endAt ? new Date(data.endAt) : null,
      createdBy: req.user._id,
    });
    await recordAudit({
      req,
      action: 'event.created',
      targetType: 'Event',
      targetId: event._id,
      details: { title: event.title },
    });
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

async function updateEvent(req, res, next) {
  try {
    const data = eventSchema.parse(req.body);
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        ...data,
        startAt: new Date(data.startAt),
        endAt: data.endAt ? new Date(data.endAt) : null,
      },
      { returnDocument: 'after' }
    );
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    await recordAudit({
      req,
      action: 'event.updated',
      targetType: 'Event',
      targetId: event._id,
    });
    res.json({ event });
  } catch (err) {
    next(err);
  }
}

async function deleteEvent(req, res, next) {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    res.json({ message: 'Event deleted.' });
  } catch (err) {
    next(err);
  }
}

async function listPages(_req, res, next) {
  try {
    const pages = await PageContent.find().sort({ key: 1 }).lean();
    res.json({ pages });
  } catch (err) {
    next(err);
  }
}

async function updatePage(req, res, next) {
  try {
    const { title, data } = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Page data object is required.' });
    }
    const page = await PageContent.findOneAndUpdate(
      { key: req.params.key },
      {
        ...(title ? { title } : {}),
        data,
        updatedBy: req.user._id,
      },
      { returnDocument: 'after', upsert: true }
    );
    await recordAudit({
      req,
      action: 'page_content.updated',
      targetType: 'PageContent',
      targetId: req.params.key,
    });
    res.json({ page });
  } catch (err) {
    next(err);
  }
}

async function listContactEnquiries(_req, res, next) {
  try {
    const contacts = await ContactEnquiry.find().sort({ createdAt: -1 }).lean();
    res.json({ contacts });
  } catch (err) {
    next(err);
  }
}

async function updateContactStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['new', 'replied', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    const contact = await ContactEnquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after' }
    );
    if (!contact) return res.status(404).json({ error: 'Contact enquiry not found.' });
    res.json({ contact });
  } catch (err) {
    next(err);
  }
}

async function getAssistantMetrics(_req, res, next) {
  try {
    const [total, answered, escalated, enquiryGuided, reportedIssues, recentLogs, settingsDoc] =
      await Promise.all([
        AssistantInteraction.countDocuments(),
        AssistantInteraction.countDocuments({ outcome: 'answered' }),
        AssistantInteraction.countDocuments({ outcome: 'escalated' }),
        AssistantInteraction.countDocuments({ outcome: 'enquiry_guided' }),
        AssistantInteraction.countDocuments({ reportedByAdmin: true }),
        AssistantInteraction.find().sort({ createdAt: -1 }).limit(25).lean(),
        PageContent.findOne({ key: 'assistantSettings' }).lean(),
      ]);

    res.json({
      metrics: {
        total,
        answered,
        escalated,
        enquiryGuided,
        reportedIssues,
      },
      recentLogs,
      settings: settingsDoc?.data || { enabled: true },
    });
  } catch (err) {
    next(err);
  }
}

async function reportAssistantIssue(req, res, next) {
  try {
    const item = await AssistantInteraction.findByIdAndUpdate(
      req.params.id,
      { reportedByAdmin: true, adminNote: String(req.body.adminNote || 'Flagged for review') },
      { returnDocument: 'after' }
    );
    if (!item) return res.status(404).json({ error: 'Interaction log not found.' });
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

async function listAuditLogs(_req, res, next) {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
}

async function listStaffUsers(_req, res, next) {
  try {
    const users = await User.find({ role: { $in: ['super_admin', 'admin', 'teacher'] } })
      .select('-passwordHash -activationTokenHash -resetTokenHash')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

async function createStaffUser(req, res, next) {
  try {
    const data = adminUserCreateSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      role: data.role,
      status: 'active',
      passwordHash,
    });
    await recordAudit({
      req,
      action: 'staff.created',
      targetType: 'User',
      targetId: user._id,
      details: { role: user.role, email: user.email },
    });
    res.status(201).json({
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  listAdmissions,
  updateAdmissionStatus,
  approveAndCreateStudent,
  listStudents,
  createStudent,
  updateStudent,
  regenerateActivationLink,
  getStudentProgress,
  updateModuleProgress,
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  listClasses,
  createClass,
  updateClass,
  deleteClass,
  listResources,
  createResource,
  deleteResource,
  uploadFile,
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  listPages,
  updatePage,
  listContactEnquiries,
  updateContactStatus,
  getAssistantMetrics,
  reportAssistantIssue,
  listAuditLogs,
  listStaffUsers,
  createStaffUser,
};
