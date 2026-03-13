const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Application = require('../models/Application');
const Internship = require('../models/Internship');
const User = require('../models/User');
const { auth, isStudent, isEmployer } = require('../middleware/auth');
const { analyzeMatch, generateCoverLetter } = require('../utils/aiMatcher');

const router = express.Router();

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Upload resume
router.post('/upload-resume', auth, isStudent, upload.single('resume'), async (req, res) => {
  try {
    console.log('📄 Resume upload started...');
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('📄 Parsing PDF...');
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    console.log('📄 Extracted text length:', resumeText.length);

    await User.findByIdAndUpdate(req.userId, {
      resumeText,
      resumeUrl: `resume_${req.userId}.pdf`
    });

    console.log('✅ Resume uploaded successfully');

    res.json({
      message: 'Resume uploaded successfully',
      resumeText: resumeText.substring(0, 500) + '...'
    });

  } catch (error) {
    console.error('❌ Resume upload error:', error);
    res.status(500).json({ error: 'Failed to upload resume: ' + error.message });
  }
});

// Apply to internship
router.post('/apply/:internshipId', auth, isStudent, async (req, res) => {
  try {
    const internshipId = req.params.internshipId;
    const { coverLetter } = req.body;

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }

    const existingApplication = await Application.findOne({
      internship: internshipId,
      applicant: req.userId
    });

    if (existingApplication) {
      return res.status(400).json({ error: 'You have already applied to this internship' });
    }

    const user = await User.findById(req.userId);
    if (!user.resumeText) {
      return res.status(400).json({ error: 'Please upload your resume first' });
    }

    console.log('🤖 Analyzing match with AI...');
    const { matchScore, aiAnalysis } = await analyzeMatch(user.resumeText, internship);

    const application = new Application({
      internship: internshipId,
      applicant: req.userId,
      matchScore,
      aiAnalysis,
      coverLetter: coverLetter || ''
    });

    await application.save();

    internship.applicationCount += 1;
    await internship.save();

    res.status(201).json({
      message: 'Application submitted successfully',
      application: {
        id: application._id,
        matchScore,
        aiAnalysis
      }
    });

  } catch (error) {
    console.error('Application error:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  }
});

// Predict match score
router.get('/predict-match/:internshipId', auth, isStudent, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }

    const user = await User.findById(req.userId);
    if (!user.resumeText) {
      return res.status(400).json({ error: 'Please upload your resume first' });
    }

    const { matchScore, aiAnalysis } = await analyzeMatch(user.resumeText, internship);

    res.json({
      matchScore,
      aiAnalysis,
      internship: {
        title: internship.title,
        company: internship.company
      }
    });

  } catch (error) {
    console.error('Match prediction error:', error);
    res.status(500).json({ error: 'Failed to predict match' });
  }
});

// Get student's applications
router.get('/my-applications', auth, isStudent, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.userId })
      .populate('internship')
      .sort({ createdAt: -1 });
    
    res.json({ applications });
  } catch (error) {
    console.error('Fetch applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// Get applications for internship (Employer)
router.get('/internship/:internshipId', auth, isEmployer, async (req, res) => {
  try {
    const internship = await Internship.findOne({
      _id: req.params.internshipId,
      postedBy: req.userId
    });

    if (!internship) {
      return res.status(404).json({ error: 'Internship not found or unauthorized' });
    }

    const applications = await Application.find({ internship: req.params.internshipId })
      .populate('applicant', 'name email resumeUrl')
      .sort({ matchScore: -1 });

    res.json({ applications });

  } catch (error) {
    console.error('Fetch internship applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// Update application status (Employer)
router.put('/:applicationId/status', auth, isEmployer, async (req, res) => {
  try {
    const { status, rejectionFeedback } = req.body;
    
    const application = await Application.findById(req.params.applicationId)
      .populate('internship');

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const internship = await Internship.findOne({
      _id: application.internship._id,
      postedBy: req.userId
    });

    if (!internship) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    application.status = status;
    if (status === 'rejected' && rejectionFeedback) {
      application.rejectionFeedback = rejectionFeedback;
    }

    await application.save();

    res.json({
      message: 'Application status updated',
      application
    });

  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ error: 'Failed to update application status' });
  }
});

module.exports = router;