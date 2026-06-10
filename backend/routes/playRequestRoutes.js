const express = require('express');
const router = express.Router();
const { getPlayRequests, createPlayRequest, joinPlayRequest } = require('../controllers/playRequestController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getPlayRequests).post(protect, createPlayRequest);
router.route('/:id/join').put(protect, joinPlayRequest);

module.exports = router;
