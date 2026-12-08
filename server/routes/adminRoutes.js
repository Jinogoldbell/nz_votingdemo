const router = require('express').Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const controller = require('../controllers/adminController');

router.use(protect, authorize('admin'));
router.get('/dashboard', controller.getDashboard);
router.post('/parties', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Party name must be 2–100 characters'),
  body('leader').trim().isLength({ min: 2, max: 100 }).withMessage('Party leader must be 2–100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be at most 500 characters'),
  body('colour').optional().matches(/^#[0-9a-fA-F]{6}$/).withMessage('Colour must be a six-digit hex value'),
], validate, controller.createParty);

module.exports = router;
