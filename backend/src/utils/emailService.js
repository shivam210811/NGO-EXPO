const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendConfirmationEmail = async (registration) => {
  const verificationLink = `${process.env.FRONTEND_URL}/verify/${registration.verificationCode}`;
  
  const mailOptions = {
    from: `"CityNeeds Help Locally" <${process.env.EMAIL_FROM}>`,
    to: registration.email,
    subject: 'Registration Confirmation - CityNeeds Help Locally',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 28px;">Registration Confirmed!</h1>
          <p style="font-size: 18px; opacity: 0.9;">CityNeeds Help Locally Expo 2024</p>
        </div>
        
        <div style="padding: 30px; background: #f8fafc; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px; color: #4a5568;">Dear ${registration.fullName},</p>
          
          <p style="font-size: 16px; color: #4a5568;">
            Thank you for registering as a <strong>${registration.registrationType.toUpperCase()}</strong> 
            for CityNeeds Help Locally Expo 2024.
          </p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
            <h3 style="color: #2d3748; margin-top: 0;">Registration Details:</h3>
            <p><strong>Registration ID:</strong> ${registration._id}</p>
            <p><strong>Type:</strong> ${registration.registrationType}</p>
            <p><strong>Email:</strong> ${registration.email}</p>
            <p><strong>Phone:</strong> ${registration.phone}</p>
            <p><strong>City:</strong> ${registration.city}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationLink}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 14px 32px; 
                      text-decoration: none; 
                      border-radius: 50px; 
                      font-weight: bold;
                      display: inline-block;">
              Verify Your Email
            </a>
            <p style="font-size: 14px; color: #718096; margin-top: 10px;">
              Your verification code: <strong>${registration.verificationCode}</strong>
            </p>
          </div>
          
          <div style="background: #edf2f7; padding: 20px; border-radius: 8px; margin-top: 30px;">
            <h4 style="color: #2d3748; margin-top: 0;">Event Information:</h4>
            <p><strong>Date:</strong> March 15-17, 2024</p>
            <p><strong>Time:</strong> 9:00 AM - 6:00 PM Daily</p>
            <p><strong>Venue:</strong> New Delhi Convention Center, Pragati Maidan</p>
          </div>
          
          <p style="font-size: 16px; color: #4a5568; margin-top: 30px;">
            Need assistance? Contact us at <a href="mailto:info@cityneeds.info" style="color: #667eea;">info@cityneeds.info</a>
          </p>
          
          <p style="font-size: 16px; color: #4a5568;">
            Best regards,<br>
            <strong>CityNeeds Help Locally Team</strong>
          </p>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #718096; font-size: 14px;">
          <p>© 2024 CityNeeds Help Locally. All rights reserved.</p>
        </div>
      </div>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Confirmation email sent to ${registration.email}`);
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Email sending failed');
  }
};