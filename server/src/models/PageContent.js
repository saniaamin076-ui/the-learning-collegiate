const mongoose = require('mongoose');

const pageContentSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, trim: true },
        title: { type: String, required: true, trim: true },
        data: { type: mongoose.Schema.Types.Mixed, required: true },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    },
    { timestamps: true }
);

module.exports = mongoose.model('PageContent', pageContentSchema);

