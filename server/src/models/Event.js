const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 180 },
        body: { type: String, required: true, trim: true },
        category: { type: String, trim: true, default: 'Institute Event' },
        location: { type: String, trim: true, default: 'Main Campus' },
        startAt: { type: Date, required: true },
        endAt: { type: Date, default: null },
        isPublished: { type: Boolean, default: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

eventSchema.index({ isPublished: 1, startAt: 1 });

module.exports = mongoose.model('Event', eventSchema);

