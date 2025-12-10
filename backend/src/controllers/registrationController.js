const Registration = require('../models/Registration');
const crypto = require('crypto');
const { sendConfirmationEmail } = require('../utils/emailService');

// @desc    Register a new participant
// @route   POST /api/registrations
// @access  Public
exports.createRegistration = async (req, res) => {
  try {
    // Check if user already registered with this email
    const existingRegistration = await Registration.findOne({ 
      email: req.body.email 
    });
    
    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }
    
    // Generate verification code
    const verificationCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    
    // Create registration
    const registration = await Registration.create({
      ...req.body,
      termsAccepted: true,
      verificationCode,
      status: 'pending'
    });
    
    // Send confirmation email
    await sendConfirmationEmail(registration);
    
    res.status(201).json({
      success: true,
      data: {
        id: registration._id,
        email: registration.email,
        registrationType: registration.registrationType,
        message: 'Registration successful. Please check your email for confirmation.'
      }
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Private/Admin
exports.getRegistrations = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (type) query.registrationType = type;
    if (status) query.status = status;
    
    const registrations = await Registration.find(query)
      .sort('-registrationDate')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await Registration.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: registrations.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get registration statistics
// @route   GET /api/registrations/stats
// @access  Public
exports.getRegistrationStats = async (req, res) => {
  try {
    const stats = await Registration.aggregate([
      {
        $group: {
          _id: '$registrationType',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Format the stats
    const formattedStats = {
      ngos: 0,
      visitors: 0,
      volunteers: 0
    };
    
    stats.forEach(stat => {
      formattedStats[stat._id + 's'] = stat.count; // Add 's' to match frontend keys
    });
    
    // Get total count
    const total = await Registration.countDocuments();
    
    res.status(200).json({
      success: true,
      data: {
        stats: formattedStats,
        total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Verify registration
// @route   GET /api/registrations/verify/:code
// @access  Public
exports.verifyRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      verificationCode: req.params.code,
      status: 'pending'
    });
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Invalid or expired verification code'
      });
    }
    
    registration.isVerified = true;
    registration.status = 'confirmed';
    registration.verificationCode = undefined;
    
    await registration.save();
    
    res.status(200).json({
      success: true,
      message: 'Registration verified successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get single registration
// @route   GET /api/registrations/:id
// @access  Private/Admin
exports.getRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: registration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Update registration status
// @route   PUT /api/registrations/:id
// @access  Private/Admin
exports.updateRegistration = async (req, res) => {
  try {
    let registration = await Registration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found'
      });
    }
    
    registration = await Registration.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      data: registration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Delete registration
// @route   DELETE /api/registrations/:id
// @access  Private/Admin
exports.deleteRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found'
      });
    }
    
    await registration.deleteOne();
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};