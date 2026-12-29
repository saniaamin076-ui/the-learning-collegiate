const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 180 },
        body: { type: String, required: true, trim: true },
        category: {
            type: String,
            enum: ['general', 'academic', 'professional', 'admissions', 'class'],
            default: 'general',
        },
        audience: {
            type: String,
            enum: ['public', 'students'],
            default: 'public',
        },
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
        classGroupId: { type: mongoose.Schema.Types.ObjectId, ref: 'ClassGroup', default: null },
        isPublished: { type: Boolean, default: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

announcementSchema.index({ isPublished: 1, audience: 1, createdAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);

