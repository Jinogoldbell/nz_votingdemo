const router = require('express').Router();
const { body, param } = require('express-validator');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const controller = require('../controllers/electionController');

router.get('/', controller.listElections);
router.get('/:electionId/ballot', protect, [
  param('electionId').isMongoId().withMessage('Valid election required'),
], validate, controller.getBallot);
router.post('/:electionId/ballot', protect, [
  param('electionId').isMongoId().withMessage('Valid election required'),
  body('partyId').isMongoId().withMessage('Valid party required'),
], validate, controller.submitBallot);
router.get('/:electionId/results', [
  param('electionId').isMongoId().withMessage('Valid election required'),
], validate, controller.getResults);

module.exports = router;
