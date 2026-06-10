const express = require('express');
const router = express.Router();
const { getCommunities, createCommunity, joinCommunity, removeMember } = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getCommunities).post(protect, createCommunity);
router.route('/:id/join').put(protect, joinCommunity);
router.route('/:id/members/:userId').delete(protect, removeMember);

module.exports = router;
