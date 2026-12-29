const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true, trim: true, maxlength: 120 },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 180,
        },
        phone: { type: String, trim: true, maxlength: 30, default: '' },
        passwordHash: { type: String, default: null },
        role: {
            type: String,
            enum: ['super_admin', 'admin', 'teacher', 'student'],
            required: true,
            default: 'student',
        },
        status: {
            type: String,
            enum: ['pending', 'active', 'suspended'],
            required: true,
            default: 'pending',
        },
        activationTokenHash: { type: String, default: null },
        activationExpiresAt: { type: Date, default: null },
        resetTokenHash: { type: String, default: null },
        resetExpiresAt: { type: Date, default: null },
        lastLoginAt: { type: Date, default: null },
    },
    { timestamps: true }
);

userSchema.index({ role: 1, status: 1 });

module.exports = mongoose.model('User', userSchema);

