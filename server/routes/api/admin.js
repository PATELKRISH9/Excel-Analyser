const express = require('express');
const router = express.Router();
const { adminAuth } = require('../../middleware/auth');
const User = require('../../models/userModel');

// @route   GET api/admin/stats
// @desc    Get platform statistics
// @access  Admin only
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    
    // Mock data for now - replace with actual statistics
    const stats = {
      totalUsers,
      totalFiles: 150,
      totalCharts: 89,
      activeUsers
    };
    
    res.json(stats);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   GET api/admin/users
// @desc    Get all users
// @access  Admin only
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   POST api/admin/users/:userId/suspend
// @desc    Suspend a user
// @access  Admin only
router.post('/users/:userId/suspend', adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { status: 'inactive' },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   POST api/admin/users/:userId/activate
// @desc    Activate a user
// @access  Admin only
router.post('/users/:userId/activate', adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { status: 'active' },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   POST api/admin/users/:userId/delete
// @desc    Delete a user
// @access  Admin only
router.post('/users/:userId/delete', adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

module.exports = router;
