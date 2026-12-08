const { Schema, model } = require('mongoose');
module.exports = model('Party', new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  logo: { type: String, default: '' },
  leader: { type: String, required: true },
  description: { type: String, default: '' },
  policies: [{ type: String }],
  colour: { type: String, default: '#1e3a8a' },
  website: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}));
