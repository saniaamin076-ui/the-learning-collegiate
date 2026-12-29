const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    prerequisites: { type: String, default: '' },
    learningOutcomes: [{ type: String }],
    assessments: { type: String, default: '' },
    order: { type: Number, default: 1 },
  },
  { _id: true }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['academic', 'professional'],
      required: true,
    },
    programmeType: {
      type: String,
      enum: ['school_class', 'professional_course', 'ai_track', 'workshop'],
      default: 'professional_course',
    },
    description: { type: String, required: true, trim: true },
    overview: { type: String, default: '' },
    targetAudience: { type: String, default: '' },
    learningOutcomes: [{ type: String }],
    subjects: [{ type: String }],
    studyGroups: [{ type: String }],
    duration: { type: String, default: '' },
    schedule: { type: String, default: '' },
    fee: { type: String, default: '' },
    showFeeAndSchedule: { type: Boolean, default: false },
    admissionRequirements: [{ type: String }],
    modules: [moduleSchema],
    certificateInfo: { type: String, default: '' },
    faqs: [faqSchema],
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

courseSchema.index({ category: 1, isPublished: 1, displayOrder: 1 });

module.exports = mongoose.model('Course', courseSchema);
