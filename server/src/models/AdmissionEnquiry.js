const mongoose = require('mongoose');

const admissionEnquirySchema = new mongoose.Schema(
  {
    referenceCode: { type: String, required: true, unique: true, trim: true },
    studentName: { type: String, required: true, trim: true, maxlength: 120 },
    guardianName: { type: String, trim: true, maxlength: 120, default: '' },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, lowercase: true, trim: true, maxlength: 180, default: '' },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    courseTitleSnapshot: { type: String, default: '' },
    studyGroup: { type: String, trim: true, default: '' },
    previousEducation: { type: String, trim: true, maxlength: 200, default: '' },
    message: { type: String, trim: true, maxlength: 1500, default: '' },
    privacyConsent: { type: Boolean, required: true },
    status: {
      type: String,
      enum: ['new', 'contacted', 'under_review', 'approved', 'rejected', 'enrolled'],
      default: 'new',
    },
    adminNotes: { type: String, trim: true, maxlength: 2000, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    linkedStudentUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

admissionEnquirySchema.index({ status: 1, createdAt: -1 });
admissionEnquirySchema.index({ courseId: 1 });

module.exports = mongoose.model('AdmissionEnquiry', admissionEnquirySchema);
