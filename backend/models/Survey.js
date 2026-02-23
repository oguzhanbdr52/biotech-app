const mongoose = require('mongoose');

const SurveySchema = new mongoose.Schema({
  userId: String,
  date: { type: Date, default: Date.now },
  answers: Object,
  riskScore: Number,
  riskLevel: String
});

module.exports = mongoose.model('Survey', SurveySchema);