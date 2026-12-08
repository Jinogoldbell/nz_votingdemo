const { Schema, model } = require('mongoose');
const schema = new Schema({
  fullName: { type: String, required: true, trim: true },
  photo: { type: String, default: '' },
  partyId: { type: Schema.Types.ObjectId, ref: 'Party', required: true },
  electorateId: { type: Schema.Types.ObjectId, ref: 'Electorate', required: true },
  biography: { type: String, default: '' },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
});
schema.index({ electorateId: 1, isActive: 1 });
module.exports = model('Candidate', schema);
