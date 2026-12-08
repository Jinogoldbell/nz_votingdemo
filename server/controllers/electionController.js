const crypto = require('crypto');
const mongoose = require('mongoose');
const Ballot = require('../models/Ballot');
const Election = require('../models/Election');
const Party = require('../models/Party');
const Participation = require('../models/Participation');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const isOpen = (election, now = new Date()) =>
  election.status === 'open' && election.startDate <= now && election.endDate >= now;

exports.listElections = asyncHandler(async (_req, res) => {
  const elections = await Election.find().sort({ startDate: -1 }).select(
    'title description startDate endDate status resultsPublished'
  );
  res.json({ elections });
});

exports.getBallot = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.electionId);
  if (!election) throw new ApiError(404, 'Election not found');
  if (!isOpen(election)) throw new ApiError(400, 'This election is not open for voting');
  if (!req.user.isEligible) throw new ApiError(403, 'This account is not eligible to vote in the demo');

  const [parties, participation] = await Promise.all([
    Party.find({ isActive: true }).sort('name').select('name logo leader description policies colour'),
    Participation.exists({ userId: req.user._id, electionId: election._id }),
  ]);
  res.json({ election, parties, hasVoted: Boolean(participation) });
});

exports.submitBallot = asyncHandler(async (req, res) => {
  const { partyId } = req.body;
  const election = await Election.findById(req.params.electionId);
  if (!election) throw new ApiError(404, 'Election not found');
  if (!isOpen(election)) throw new ApiError(400, 'This election is not open for voting');
  if (!req.user.isEligible) throw new ApiError(403, 'This account is not eligible to vote in the demo');

  const party = await Party.findOne({ _id: partyId, isActive: true });
  if (!party) throw new ApiError(400, 'Select an active party');

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Participation.create([{
        userId: req.user._id,
        electionId: election._id,
      }], { session });
      await Ballot.create([{
        electionId: election._id,
        partyId: party._id,
        ballotReference: crypto.randomBytes(24).toString('hex'),
      }], { session });
      await User.updateOne({ _id: req.user._id }, { $set: { hasVoted: true } }, { session });
    });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'A ballot has already been submitted for this account');
    throw error;
  } finally {
    await session.endSession();
  }

  res.status(201).json({ message: 'Your demo party vote has been recorded. Your choice is not linked to your account.' });
});

exports.getResults = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.electionId);
  if (!election) throw new ApiError(404, 'Election not found');
  if (election.status !== 'closed' || !election.resultsPublished) {
    throw new ApiError(403, 'Results have not been published');
  }

  const [partyCounts, parties, totalBallots] = await Promise.all([
    Ballot.aggregate([
      { $match: { electionId: election._id } },
      { $group: { _id: '$partyId', votes: { $sum: 1 } } },
    ]),
    Party.find().select('name colour'),
    Ballot.countDocuments({ electionId: election._id }),
  ]);

  const countsByParty = new Map(partyCounts.map((result) => [String(result._id), result.votes]));
  const partyResults = parties.map((party) => ({
    party,
    votes: countsByParty.get(String(party._id)) || 0,
  }));
  const highestCount = Math.max(0, ...partyResults.map((result) => result.votes));
  const winners = highestCount === 0
    ? []
    : partyResults.filter((result) => result.votes === highestCount).map((result) => result.party);

  res.json({
    election,
    totalBallots,
    partyResults,
    winners,
  });
});
