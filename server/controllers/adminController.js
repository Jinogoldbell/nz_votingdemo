const Ballot = require('../models/Ballot');
const Election = require('../models/Election');
const Party = require('../models/Party');
const asyncHandler = require('../utils/asyncHandler');

exports.createParty = asyncHandler(async (req, res) => {
  const { name, leader, description, colour } = req.body;
  const party = await Party.create({ name, leader, description, colour });
  res.status(201).json({ party });
});

exports.getDashboard = asyncHandler(async (_req, res) => {
  const [elections, parties, groupedVotes] = await Promise.all([
    Election.find().sort({ startDate: -1 }),
    Party.find().sort('name').select('name colour isActive'),
    Ballot.aggregate([
      { $group: { _id: { electionId: '$electionId', partyId: '$partyId' }, votes: { $sum: 1 } } },
    ]),
  ]);

  const voteCounts = new Map(groupedVotes.map((entry) => [
    `${entry._id.electionId}:${entry._id.partyId}`,
    entry.votes,
  ]));

  const electionResults = elections.map((election) => {
    const partyResults = parties.map((party) => ({
      party,
      votes: voteCounts.get(`${election._id}:${party._id}`) || 0,
    }));
    const totalVotes = partyResults.reduce((total, result) => total + result.votes, 0);
    const highestCount = Math.max(0, ...partyResults.map((result) => result.votes));
    const winners = highestCount === 0
      ? []
      : partyResults.filter((result) => result.votes === highestCount).map((result) => result.party);

    return {
      ...election.toObject(),
      totalVotes,
      partyResults,
      winners,
    };
  });

  res.json({ parties, elections: electionResults });
});
