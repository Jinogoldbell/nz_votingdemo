const { Schema, model } = require('mongoose');
// Anonymous party ballot: deliberately contains no link back to the voter.
module.exports = model('Ballot', new Schema({
  electionId: { type: Schema.Types.ObjectId, ref: 'Election', required: true, index: true },
  partyId: { type: Schema.Types.ObjectId, ref: 'Party', required: true },
  candidateId: { type: Schema.Types.ObjectId, ref: 'Candidate' },
  electorateId: { type: Schema.Types.ObjectId, ref: 'Electorate' },
  ballotReference: { type: String, required: true, unique: true },
  submittedAt: { type: Date, default: Date.now },
}));
