const CommunityGroup = require('../models/CommunityGroup');

// @desc    Get all active/verified communities
// @route   GET /api/communities
const getCommunities = async (req, res) => {
  try {
    // For MVP, return all communities so they can browse
    const communities = await CommunityGroup.find({}).populate('organizer', 'name').populate('members', 'name');
    res.json(communities);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Create a community
// @route   POST /api/communities
const createCommunity = async (req, res) => {
  try {
    const { name, description, location } = req.body;
    const group = await CommunityGroup.create({
      name,
      description,
      location,
      organizer: req.user._id,
      members: [req.user._id]
    });
    res.status(201).json(group);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Join a community
// @route   PUT /api/communities/:id/join
const joinCommunity = async (req, res) => {
  try {
    const group = await CommunityGroup.findById(req.params.id);
    if (group) {
      if (!group.members.includes(req.user._id)) {
        group.members.push(req.user._id);
        await group.save();
      }
      res.json(group);
    } else { res.status(404).json({ message: 'Not found' }); }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Remove a member
// @route   DELETE /api/communities/:id/members/:userId
const removeMember = async (req, res) => {
  try {
    const group = await CommunityGroup.findById(req.params.id);
    if (group && group.organizer.toString() === req.user._id.toString()) {
      group.members = group.members.filter(m => m.toString() !== req.params.userId);
      await group.save();
      res.json(group);
    } else {
      res.status(401).json({ message: 'Not authorized or not found' });
    }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getCommunities, createCommunity, joinCommunity, removeMember };
