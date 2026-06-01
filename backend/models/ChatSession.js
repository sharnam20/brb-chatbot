const mongoose = require('mongoose');

const ChatSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  currentQuestionIndex: { type: Number, default: 0 },
  answers: [{ question: String, answer: String, spinType: String, bucket: String }],
  askedQuestions: [String],
  bucket: { type: String, default: null },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ChatSession', ChatSessionSchema);
