const mongoose = require('mongoose');

const audioNoteSchema = new mongoose.Schema({
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    audioUrl: { type: String, required: true },
    duration: { type: Number }, // seconds
    status: { type: String, enum: ['Uploading', 'Processing', 'Ready', 'Failed'], default: 'Uploading' },
    transcript: { type: String }, // User-editable full text
    summary: { type: String },
    source: { type: String, enum: ['App', 'Upload'], default: 'App' },
    issues: [{
        title: String,
        description: String,
        severity: String,
        recommendation: String
    }],
    changeOrderCandidates: [{
        description: String,
        reason: String,
        sourceQuote: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('AudioNote', audioNoteSchema);
