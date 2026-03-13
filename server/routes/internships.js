const express = require('express');
const Internship = require('../models/Internship');
const { auth, isEmployer } = require('../middleware/auth');

const router = express.Router();

// Get all active internships
router.get('/', async (req, res) => {
  try {
    const internships = await Internship.find({ isActive: true })
      .populate('postedBy', 'name companyName')
      .sort({ createdAt: -1 });
    
    res.json({ internships });
  } catch (error) {
    console.error('Fetch internships error:', error);
    res.status(500).json({ error: 'Failed to fetch internships' });
  }
});

// Get single internship by ID
router.get('/:id', async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('postedBy', 'name companyName email');
    
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }
    
    res.json({ internship });
  } catch (error) {
    console.error('Fetch internship error:', error);
    res.status(500).json({ error: 'Failed to fetch internship' });
  }
});

// Create new internship (Employer only)
router.post('/', auth, isEmployer, async (req, res) => {
  try {
    const {
      title,
      description,
      requiredSkills,
      location,
      duration,
      stipend,
      experienceRequired
    } = req.body;

    const internship = new Internship({
      title,
      company: req.user.companyName,
      description,
      requiredSkills,
      location,
      duration,
      stipend,
      experienceRequired,
      postedBy: req.userId
    });

    await internship.save();

    res.status(201).json({
      message: 'Internship posted successfully',
      internship
    });

  } catch (error) {
    console.error('Create internship error:', error);
    res.status(500).json({ error: 'Failed to create internship' });
  }
});

// Get internships posted by logged-in employer
router.get('/my/postings', auth, isEmployer, async (req, res) => {
  try {
    const internships = await Internship.find({ postedBy: req.userId })
      .sort({ createdAt: -1 });
    
    res.json({ internships });
  } catch (error) {
    console.error('Fetch my internships error:', error);
    res.status(500).json({ error: 'Failed to fetch your internships' });
  }
});

module.exports = router;