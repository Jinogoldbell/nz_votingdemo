const { Schema, model } = require('mongoose');
module.exports = model('Electorate', new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  region: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
}));
