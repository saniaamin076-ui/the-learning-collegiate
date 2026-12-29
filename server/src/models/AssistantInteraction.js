const mongoose = require('mongoose');

const assistantInteractionSchema = new mongoose.Schema(
    {
        sessionId: { type: String, default: '' },
        userMessage: { type: String, required: true, maxlength: 1000 },
        outcome: {
            type: String,
            enum: ['answered', 'escalated', 'enquiry_guided', 'disabled', 'reported_issue'],
            required: true,
        },
        matchedCourseSlug: { type: String, default: '' },
        escalationReason: { type: String, default: '' },
        reportedByAdmin: { type: Boolean, default: false },
        adminNote: { type: String, default: '' },
    },
    { timestamps: true }
);

assistantInteractionSchema.index({ outcome: 1, createdAt: -1 });

module.exports = mongoose.model('AssistantInteraction', assistantInteractionSchema);

