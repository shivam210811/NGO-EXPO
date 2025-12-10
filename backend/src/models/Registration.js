const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema({
  // Common Fields
  registrationType: {
    type: String,
    enum: ['visitor', 'ngo', 'volunteer'],
    required: true
  },
  fullName: {
    type: String,
    required: [true, 'Please add a name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Please add a phone number'],
    match: [/^[0-9]{10}$/, 'Please add a valid 10-digit phone number']
  },
  city: {
    type: String,
    required: [true, 'Please add a city']
  },
  
  // NGO Specific Fields
  organizationName: String,
  registrationNumber: String,
  designation: String,
  focusAreas: [String],
  website: String,
  description: String,
  
  // Volunteer Specific Fields
  age: {
    type: Number,
    min: 18
  },
  occupation: String,
  volunteerRoles: [String],
  availability: [String],
  experience: String,
  
  // Visitor Specific Fields
  visitorType: String,
  visitorOrganization: String,
  visitorInterests: [String],
  visitorGoals: String,
  
  // Meta Data
  termsAccepted: {
    type: Boolean,
    required: true,
    default: false
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationCode: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  }
});

// Create indexes for better query performance
RegistrationSchema.index({ email: 1 });
RegistrationSchema.index({ registrationType: 1 });
RegistrationSchema.index({ city: 1 });

module.exports = mongoose.model('Registration', RegistrationSchema);