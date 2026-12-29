const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    studentCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    guardianName: { type: String, trim: true, maxlength: 120, default: '' },
    previousEducation: { type: String, trim: true, maxlength: 200, default: '' },
    enrolmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdmissionEnquiry',
      default: null,
    },
    enrolledProgrammes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    assignedClassIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ClassGroup' }],
    admissionDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['pending', 'active', 'suspended', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

studentProfileSchema.index({ enrolledProgrammes: 1 });
studentProfileSchema.index({ assignedClassIds: 1 });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
