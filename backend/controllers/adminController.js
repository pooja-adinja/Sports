const User = require('../models/User');
const CommunityGroup = require('../models/CommunityGroup');
const GameCategory = require('../models/GameCategory');
const Report = require('../models/Report');

// @desc    Get Platform Stats
// @route   GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const groupsCount = await CommunityGroup.countDocuments();
    const reportsCount = await Report.countDocuments({ status: 'Pending' });
    res.json({ usersCount, groupsCount, reportsCount });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Delete User
// @route   DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Get all Communities
// @route   GET /api/admin/communities
const getCommunities = async (req, res) => {
  try {
    const communities = await CommunityGroup.find({});
    res.json(communities);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Verify Community
// @route   PUT /api/admin/communities/:id/verify
const verifyCommunity = async (req, res) => {
  try {
    const group = await CommunityGroup.findById(req.params.id);
    if (group) {
      group.isVerified = true;
      await group.save();
      res.json(group);
    } else { res.status(404).json({ message: 'Group not found' }); }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Get Game Categories
// @route   GET /api/admin/games
const getGames = async (req, res) => {
  try {
    const games = await GameCategory.find({});
    res.json(games);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Add Game Category
// @route   POST /api/admin/games
const addGame = async (req, res) => {
  try {
    const game = await GameCategory.create({ name: req.body.name });
    res.status(201).json(game);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Delete Game Category
// @route   DELETE /api/admin/games/:id
const deleteGame = async (req, res) => {
  try {
    await GameCategory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Game removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Get Reports
// @route   GET /api/admin/reports
const getReports = async (req, res) => {
  try {
    const reports = await Report.find({});
    res.json(reports);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Resolve Report
// @route   PUT /api/admin/reports/:id/resolve
const resolveReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (report) {
      report.status = 'Resolved';
      await report.save();
      res.json(report);
    } else { res.status(404).json({ message: 'Report not found' }); }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = {
  getStats, deleteUser, getCommunities, verifyCommunity,
  getGames, addGame, deleteGame, getReports, resolveReport
};
