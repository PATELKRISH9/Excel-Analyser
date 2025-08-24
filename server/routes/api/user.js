const express = require('express');
const router = express.Router();
const { auth } = require('../../middleware/auth');
const User = require('../../models/userModel');

// @route   GET api/user/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    res.json(req.user);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   GET api/user/upload-history
// @desc    Get user upload history
// @access  Private
router.get('/upload-history', auth, async (req, res) => {
  try {
    // Mock data for now - replace with actual upload history logic
    const history = [
      {
        id: 1,
        fileName: 'sample-data.xlsx',
        uploadDate: new Date(),
        status: 'completed',
        chartsGenerated: 3
      }
    ];
    res.json(history);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   POST api/user/upload
// @desc    Upload Excel file
// @access  Private
router.post('/upload', auth, async (req, res) => {
  try {
    // Mock response for now - replace with actual file upload logic
    res.json({ message: 'File uploaded successfully', fileId: Date.now() });
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   GET api/user/uploaded-files
// @desc    Get user's uploaded files
// @access  Private
router.get('/uploaded-files', auth, async (req, res) => {
  try {
    // Mock data for now - replace with actual file list logic
    const files = [
      {
        id: 1,
        name: 'sample-data.xlsx',
        uploadDate: new Date(),
        sheets: ['Sheet1', 'Sheet2', 'Sheet3']
      }
    ];
    res.json(files);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   GET api/user/file-data/:fileId/:sheetName
// @desc    Get file data for chart generation
// @access  Private
router.get('/file-data/:fileId/:sheetName', auth, async (req, res) => {
  try {
    // Mock data for now - replace with actual file data logic
    const data = {
      headers: ['Name', 'Age', 'City', 'Salary'],
      rows: [
        ['John Doe', 30, 'New York', 50000],
        ['Jane Smith', 25, 'Los Angeles', 60000],
        ['Bob Johnson', 35, 'Chicago', 70000]
      ]
    };
    res.json(data);
  } catch (err) {
    console.log(err.message);
    res.status(500).send('server error');
  }
});

// @route   POST api/users
// @desc    ADD USERS
// @access  PUBLIC
router.post('/', async (req, res) => {
  try {
    const userData = req.body;
    User.insertMany(userData);
    res.json(userData);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server error');
  }
});

// @route   DELETE api/users
// @desc    DELETE USERS
// @access  PUBLIC
router.delete('/', async (req, res) => {
  try {
    User.deleteMany().then(function () {
      console.log('Data deleted'); // Success
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server error');
  }
});

module.exports = router;
