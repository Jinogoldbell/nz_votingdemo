require('dotenv').config();
const connectDB = require('../config/db');
const Election = require('../models/Election');
const Party = require('../models/Party');

const partyData = [
  { name: 'Aotearoa Green Future', leader: 'Mara Te Rangi', colour: '#16845b', description: 'Fictional party focused on climate and conservation.', policies: ['Clean energy', 'Native habitat restoration'] },
  { name: 'Community First', leader: 'James Raukawa', colour: '#2867a8', description: 'Fictional party focused on local communities.', policies: ['Local services', 'Affordable homes'] },
  { name: 'Progress Alliance', leader: 'Anika Wells', colour: '#a43d60', description: 'Fictional party focused on opportunity and innovation.', policies: ['Skills and training', 'Small business support'] },
];
async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await connectDB();

  for (const data of partyData) {
    await Party.findOneAndUpdate(
      { name: data.name }, { $set: data }, { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const now = new Date();
  const election = await Election.findOneAndUpdate(
    { title: 'NZ Voting Demo 2026' },
    {
      $set: {
        description: 'A fictional party-vote election for this educational demo.',
      },
      $setOnInsert: {
        title: 'NZ Voting Demo 2026',
        startDate: new Date(now.getTime() - 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
        status: 'open',
        resultsPublished: false,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Seeded demo election "${election.title}" with fictional parties.`);
  process.exit(0);
}

seed().catch((error) => {
  console.error('Demo seed failed:', error);
  process.exit(1);
});
