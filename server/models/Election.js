const { Schema, model } = require('mongoose');
module.exports = model('Election', new Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['draft', 'open', 'closed'], default: 'draft' },
  resultsPublished: { type: Boolean, default: false },
}));
