const { Schema, model } = require('mongoose');
const schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  electionId: { type: Schema.Types.ObjectId, ref: 'Election', required: true },
  votedAt: { type: Date, default: Date.now },
});
// The unique compound index is what hard-prevents a second ballot, even under race conditions.
schema.index({ userId: 1, electionId: 1 }, { unique: true });
module.exports = model('Participation', schema);
