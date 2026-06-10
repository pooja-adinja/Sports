const PlayRequest = require('../models/PlayRequest');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Get all play requests for feed
// @route   GET /api/play-requests
const getPlayRequests = async (req, res) => {
  try {
    // Sort by latest created
    const requests = await PlayRequest.find({})
      .populate('organizer', 'name skillLevel')
      .populate('community', 'name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Create a play request
// @route   POST /api/play-requests
const createPlayRequest = async (req, res) => {
  try {
    const { game, location, time, isRecurring, recurringFrequency, communityId } = req.body;
    const request = await PlayRequest.create({
      game,
      location,
      time,
      isRecurring,
      recurringFrequency,
      organizer: req.user._id,
      community: communityId || null,
      participants: []
    });
    res.status(201).json(request);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Join a play request
// @route   PUT /api/play-requests/:id/join
const joinPlayRequest = async (req, res) => {
  try {
    const request = await PlayRequest.findById(req.params.id);
    if (request) {
      if (!request.participants.includes(req.user._id)) {
        request.participants.push(req.user._id);
        await request.save();
        
        // Create notification for organizer
        if (request.organizer.toString() !== req.user._id.toString()) {
          const joiner = await User.findById(req.user._id);
          await Notification.create({
            user: request.organizer,
            message: `${joiner.name} joined your ${request.game} play request!`
          });
        }
      }
      res.json(request);
    } else { res.status(404).json({ message: 'Not found' }); }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getPlayRequests, createPlayRequest, joinPlayRequest };
