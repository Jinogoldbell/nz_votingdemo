// Temporary public endpoint so the registration form can list electorates (full CRUD comes in Phase 4).
const router = require('express').Router();
const Electorate = require('../models/Electorate');
const asyncHandler = require('../utils/asyncHandler');
router.get('/electorates', asyncHandler(async (_req, res) => res.json(await Electorate.find().sort('name'))));
module.exports = router;
