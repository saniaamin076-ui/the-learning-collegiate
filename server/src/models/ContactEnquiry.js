const mongoose = require('mongoose');

const contactEnquirySchema = new mongoose.Schema(
    {
        referenceCode: { type: String, required: true, unique: true, trim: true },
        name: { type: String, required: true, trim: true, maxlength: 120 },
        email: { type: String, lowercase: true, trim: true, maxlength: 180, default: '' },
        phone: { type: String, required: true, trim: true, maxlength: 30 },
        subject: { type: String, trim: true, maxlength: 160, default: 'General Enquiry' },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
        status: {
            type: String,
            enum: ['new', 'replied', 'resolved'],
            default: 'new',
        },
    },
    { timestamps: true }
);

contactEnquirySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('ContactEnquiry', contactEnquirySchema);

