const mongoose = require('mongoose');

const classGroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    teacherIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    schedule: { type: String, trim: true, default: '' },
    roomOrPlatform: { type: String, trim: true, default: '' },
    studentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    meetingLink: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

classGroupSchema.index({ courseId: 1, isActive: 1 });
classGroupSchema.index({ studentIds: 1 });

module.exports = mongoose.model('ClassGroup', classGroupSchema);
