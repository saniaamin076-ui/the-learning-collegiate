const mongoose = require('mongoose');

const learningResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    resourceType: {
      type: String,
      enum: ['document', 'video', 'link'],
      required: true,
    },
    resourceUrl: { type: String, required: true, trim: true },
    fileName: { type: String, trim: true, default: '' },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    classGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClassGroup',
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    visibility: {
      type: String,
      enum: ['enrolled_students', 'class_only', 'admin_only'],
      default: 'enrolled_students',
    },
  },
  { timestamps: true }
);

learningResourceSchema.index({ courseId: 1, classGroupId: 1 });

module.exports = mongoose.model('LearningResource', learningResourceSchema);
