const mongoose = require('mongoose');

const GeneratedBriefSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  bucket: String,
  markdown: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GeneratedBrief', GeneratedBriefSchema);
