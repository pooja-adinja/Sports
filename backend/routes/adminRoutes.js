const express = require('express');
const router = express.Router();
const {
  getStats, deleteUser, getCommunities, verifyCommunity,
  getGames, addGame, deleteGame, getReports, resolveReport
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');

// Add an admin middleware in a real app, but for MVP we just use protect
router.route('/stats').get(protect, getStats);
router.route('/users/:id').delete(protect, deleteUser);

router.route('/communities').get(protect, getCommunities);
router.route('/communities/:id/verify').put(protect, verifyCommunity);

router.route('/games').get(protect, getGames).post(protect, addGame);
router.route('/games/:id').delete(protect, deleteGame);

router.route('/reports').get(protect, getReports);
router.route('/reports/:id/resolve').put(protect, resolveReport);

module.exports = router;
