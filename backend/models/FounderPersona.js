const mongoose = require('mongoose');

const FounderPersonaSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  expectedBucket: { type: String, enum: ['GTM', 'Sales', 'Pricing', 'Brand', 'Ops'] },
  answers: [String]
});

module.exports = mongoose.model('FounderPersona', FounderPersonaSchema);
