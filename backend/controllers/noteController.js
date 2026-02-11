const AudioNote = require('../models/AudioNote');
const TaskItem = require('../models/TaskItem');

const createAudioNote = async (req, res) => {
    try {
        const { jobId, audioUrl, duration } = req.body;
        
        const note = await AudioNote.create({
            jobId,
            user: req.user._id,
            audioUrl,
            duration,
            status: 'Processing' // Assume processing starts immediately
        });

        // Trigger AI processing here (Webhook to n8n or internal service)
        // For now, we just save it.
        
        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAudioNotes = async (req, res) => {
    try {
        const { jobId } = req.query;
        let query = { user: req.user._id };
        if (jobId) query.jobId = jobId;

        const notes = await AudioNote.find(query).sort({ createdAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getNoteDetails = async (req, res) => {
    try {
        const note = await AudioNote.findById(req.params.id).populate('jobId');
        if (!note) return res.status(404).json({ message: 'Note not found' });

        const tasks = await TaskItem.find({ sourceNote: note._id });
        
        res.json({ note, tasks });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const processNote = async (req, res) => {
    try {
        const note = await AudioNote.findById(req.params.id);
        if (!note) return res.status(404).json({ message: 'Note not found' });

        // If using local file system storage (for dev purposes)
        // In production with S3, you might stream the S3 object or pass the signed URL to n8n if n8n supports it.
        // For this implementation, we will assume we are passing the file URL or re-downloading to stream.
        // However, n8n webhook expects binary. 
        // Simplification: We will send the S3 URL and Metadata to n8n, 
        // AND getting the file stream if possible, but n8n 'Binary' property usually expects a file upload.
        
        // Strategy: Use axios to fetch the file from S3 (or public URL) as stream, then form-data to n8n.
        
        console.log(`Processing note ${note._id} with AI...`);

        // 1. Get the file stream (assuming audioUrl is accessible)
        const fileResponse = await axios.get(note.audioUrl, { responseType: 'stream' });
        
        // 2. Prepare Form Data
        const form = new FormData();
        form.append('file', fileResponse.data, 'audio.m4a');
        form.append('jobId', note.jobId.toString());
        form.append('meetingType', 'Field Walkthrough'); // Could be dynamic
        form.append('recordingTimestamp', note.createdAt.toISOString());

        // 3. Send to n8n Webhook
        // REPLACE WITH YOUR ACTUAL N8N WEBHOOK URL
        const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/56de15fe-5286-4bda-880a-e67c5aa87aa4';
        
        const n8nResponse = await axios.post(N8N_WEBHOOK_URL, form, {
            headers: {
                ...form.getHeaders()
            }
        });

        const aiData = n8nResponse.data;

        // 4. Update AudioNote with AI results
        note.status = 'Ready';
        note.transcript = aiData.rawTranscript?.map(t => `[${t.time}] ${t.speaker}: ${t.text}`).join('\n') || '';
        note.summary = aiData.summary || '';
        
        if (aiData.issues) {
            note.issues = aiData.issues;
        }
        
        if (aiData.changeOrderCandidates) {
            note.changeOrderCandidates = aiData.changeOrderCandidates;
        }

        await note.save();

        // 5. Create Task Items
        if (aiData.actionItems && Array.isArray(aiData.actionItems)) {
            for (const item of aiData.actionItems) {
                await TaskItem.create({
                    title: item.title,
                    description: item.description,
                    status: 'Open',
                    priority: item.priority || 'Medium',
                    jobId: note.jobId,
                    assignee: null, // AI detected assignee logic could go here to match Users
                    sourceNote: note._id,
                    sourceSegment: item.sourceQuote
                });
            }
        }
        
        // Future: Save Issues/Risks and Change Candidates to their own collections or metadata

        res.json({ message: 'AI Processing Complete', note, aiData });

    } catch (error) {
        console.error("AI Processing Error:", error.message);
        // Don't crash, just report error
        res.status(500).json({ message: 'AI Processing Failed: ' + error.message });
    }
};

module.exports = { createAudioNote, getAudioNotes, getNoteDetails, processNote };
