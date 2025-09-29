const nodemailer = require('nodemailer');
require('dotenv').config();
class MailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            
             host: "smtp.example.com",
             port: 587,
             secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    
    async sendOTP(email, otp, type = 'registration') {
        const subject = type === 'registration' ? 'Verify Your Account - Alpha Knowledge' : 'Reset Your Password - Alpha Knowledge';
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">Alpha Knowledge Platform</h2>
                <p>Your OTP for ${type} is:</p>
                <div style="background: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; color: #007bff;">
                    ${otp}
                </div>
                <p>This OTP will expire in 10 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            </div>
        `;

        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: email,
                subject: subject,
                html: html
            });
            return true;
        } catch (error) {
            console.error('Email sending failed:', error.message);
            return false;
        }
    }

    async sendWelcomeEmail(email, name) {
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">Welcome to Alpha Knowledge!</h2>
                <p>Hi ${name},</p>
                <p>Welcome to Alpha Knowledge - your comprehensive CS education platform!</p>
                <p>Start your coding journey with structured courses, mentorship, and interactive problem solving.</p>
                <p>Happy coding!</p>
            </div>
        `;

        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Welcome to Alpha Knowledge Platform!',
                html: html
            });
            return true;
        } catch (error) {
            console.error('Welcome email failed:', error.message);
            return false;
        }
    }
}

module.exports = new MailService();
