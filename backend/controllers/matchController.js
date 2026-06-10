const User = require('../models/User');

// @desc    Get all nearby users looking for a match
// @route   GET /api/matches
// @access  Private
const getMatches = async (req, res) => {
  try {
    const { game, location } = req.query;
    
    // Build query
    let query = {};
    
    // Don't show the current user in their own match feed
    query._id = { $ne: req.user._id };
    
    if (game && game !== 'All Games') {
      query.preferredGames = game;
    }
    
    // In a production app, we would use geospatial queries ($near) with MongoDB.
    // For this MVP, we filter by string location type (home, society, ground).
    if (location) {
      query.playingLocations = location;
    }

    const matches = await User.find(query).select('-password');
    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMatches };
