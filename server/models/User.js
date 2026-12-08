const { Schema, model } = require('mongoose');
const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  dateOfBirth: { type: Date, required: true },
  electorateId: { type: Schema.Types.ObjectId, ref: 'Electorate' },
  role: { type: String, enum: ['voter', 'admin'], default: 'voter' },
  isEligible: { type: Boolean, default: true },
  hasVoted: { type: Boolean, default: false }, // mirrors Participation for dashboard convenience
  createdAt: { type: Date, default: Date.now },
});
module.exports = model('User', userSchema);
