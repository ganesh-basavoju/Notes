const mongoose = require('mongoose');

const taskItemSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['Open', 'In Progress', 'Blocked', 'Done'], default: 'Open' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    dueDate: { type: Date },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    sourceNote: { type: mongoose.Schema.Types.ObjectId, ref: 'AudioNote' }, // Link to source
    sourceSegment: { type: String } // Text reference
}, { timestamps: true });

module.exports = mongoose.model('TaskItem', taskItemSchema);
