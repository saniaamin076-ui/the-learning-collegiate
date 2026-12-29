const mongoose = require('mongoose');

const moduleProgressSchema = new mongoose.Schema(
    {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
        moduleId: { type: mongoose.Schema.Types.ObjectId, required: true },
        status: {
            type: String,
            enum: ['not_started', 'in_progress', 'completed'],
            default: 'not_started',
        },
        assessmentPassed: { type: Boolean, default: false },
        completedAt: { type: Date, default: null },
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        notes: { type: String, trim: true, default: '' },
    },
    { timestamps: true }
);

moduleProgressSchema.index({ studentId: 1, courseId: 1, moduleId: 1 }, { unique: true });

module.exports = mongoose.model('ModuleProgress', moduleProgressSchema);

