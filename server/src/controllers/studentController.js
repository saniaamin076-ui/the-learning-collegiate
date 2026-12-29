const StudentProfile = require('../models/StudentProfile');
const Course = require('../models/Course');
const ClassGroup = require('../models/ClassGroup');
const LearningResource = require('../models/LearningResource');
const Announcement = require('../models/Announcement');
const ModuleProgress = require('../models/ModuleProgress');
const User = require('../models/User');
const { studentProfileUpdateSchema } = require('../validators/schemas');

async function getStudentScope(userId) {
  const profile = await StudentProfile.findOne({ userId }).lean();
  const classGroups = await ClassGroup.find({
    $or: [{ studentIds: userId }, { _id: { $in: profile?.assignedClassIds || [] } }],
    isActive: true,
  })
    .populate('courseId', 'title slug category duration modules certificateInfo')
    .populate('teacherIds', 'fullName email')
    .lean();

  const courseIdSet = new Set(
    (profile?.enrolledProgrammes || []).map((id) => String(id))
  );
  for (const cg of classGroups) {
    if (cg.courseId?._id) {
      courseIdSet.add(String(cg.courseId._id));
    }
  }

  const classGroupIdSet = new Set([
    ...(profile?.assignedClassIds || []).map((id) => String(id)),
    ...classGroups.map((cg) => String(cg._id)),
  ]);

  return {
    profile,
    classGroups,
    courseIds: Array.from(courseIdSet),
    classGroupIds: Array.from(classGroupIdSet),
  };
}

async function getDashboard(req, res, next) {
  try {
    const scope = await getStudentScope(req.user._id);
    const [courses, resources, announcements, progress] = await Promise.all([
      Course.find({ _id: { $in: scope.courseIds } })
        .select('title slug category duration modules certificateInfo subjects')
        .lean(),
      LearningResource.find({
        visibility: { $ne: 'admin_only' },
        $or: [
          { visibility: 'enrolled_students', courseId: { $in: scope.courseIds } },
          { visibility: 'class_only', classGroupId: { $in: scope.classGroupIds } },
        ],
      })
        .populate('courseId', 'title slug')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Announcement.find({
        isPublished: true,
        audience: 'students',
        $or: [
          { courseId: null, classGroupId: null },
          { courseId: { $in: scope.courseIds } },
          { classGroupId: { $in: scope.classGroupIds } },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      ModuleProgress.find({ studentId: req.user._id }).lean(),
    ]);

    res.json({
      profile: scope.profile,
      courses,
      classes: scope.classGroups,
      recentResources: resources,
      announcements,
      moduleProgress: progress,
    });
  } catch (err) {
    next(err);
  }
}

async function getCourses(req, res, next) {
  try {
    const scope = await getStudentScope(req.user._id);
    const [courses, progress] = await Promise.all([
      Course.find({ _id: { $in: scope.courseIds } }).lean(),
      ModuleProgress.find({ studentId: req.user._id }).lean(),
    ]);

    const progressMap = {};
    for (const p of progress) {
      progressMap[String(p.moduleId)] = p;
    }

    const enriched = courses.map((course) => ({
      ...course,
      modules: (course.modules || []).map((mod) => ({
        ...mod,
        progress: progressMap[String(mod._id)] || {
          status: 'not_started',
          assessmentPassed: false,
        },
      })),
    }));

    res.json({ courses: enriched });
  } catch (err) {
    next(err);
  }
}

async function getClasses(req, res, next) {
  try {
    const scope = await getStudentScope(req.user._id);
    res.json({ classes: scope.classGroups });
  } catch (err) {
    next(err);
  }
}

async function getResources(req, res, next) {
  try {
    const scope = await getStudentScope(req.user._id);
    const filter = {
      visibility: { $ne: 'admin_only' },
      $or: [
        { visibility: 'enrolled_students', courseId: { $in: scope.courseIds } },
        { visibility: 'class_only', classGroupId: { $in: scope.classGroupIds } },
      ],
    };

    const resources = await LearningResource.find(filter)
      .populate('courseId', 'title slug')
      .populate('classGroupId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ resources });
  } catch (err) {
    next(err);
  }
}

async function getAnnouncements(req, res, next) {
  try {
    const scope = await getStudentScope(req.user._id);
    const announcements = await Announcement.find({
      isPublished: true,
      audience: 'students',
      $or: [
        { courseId: null, classGroupId: null },
        { courseId: { $in: scope.courseIds } },
        { classGroupId: { $in: scope.classGroupIds } },
      ],
    })
      .populate('courseId', 'title')
      .populate('classGroupId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ announcements });
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const scope = await getStudentScope(req.user._id);
    res.json({
      user: req.user,
      profile: scope.profile,
      classes: scope.classGroups,
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const data = studentProfileUpdateSchema.parse(req.body);
    const updates = {};
    if (data.fullName !== undefined) updates.fullName = data.fullName;
    if (data.phone !== undefined) updates.phone = data.phone;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      returnDocument: 'after',
      select: '-passwordHash -activationTokenHash -resetTokenHash',
    }).lean();

    res.json({ user, message: 'Profile updated successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  getCourses,
  getClasses,
  getResources,
  getAnnouncements,
  getProfile,
  updateProfile,
};
