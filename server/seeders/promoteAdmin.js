require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function promoteAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Usage: npm run promote-admin -- user@example.com');
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');

  await connectDB();
  try {
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: 'admin' } },
      { new: true, runValidators: true }
    ).select('email role');
    if (!user) throw new Error(`No account found for ${email}. Register that account first.`);
    console.log(`Admin role granted to ${user.email}. Sign out and sign in again to refresh the client session.`);
  } finally {
    await mongoose.disconnect();
  }
}

promoteAdmin().catch((error) => {
  console.error('Could not promote admin:', error.message);
  process.exitCode = 1;
});
