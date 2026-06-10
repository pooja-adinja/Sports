const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.location = req.body.location || user.location;
      user.preferredGames = req.body.preferredGames || user.preferredGames;
      user.skillLevel = req.body.skillLevel || user.skillLevel;
      user.availability = req.body.availability || user.availability;
      user.playingLocations = req.body.playingLocations || user.playingLocations;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        location: updatedUser.location,
        preferredGames: updatedUser.preferredGames,
        skillLevel: updatedUser.skillLevel,
        availability: updatedUser.availability,
        playingLocations: updatedUser.playingLocations,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (Admin)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { updateUserProfile, getUsers };
