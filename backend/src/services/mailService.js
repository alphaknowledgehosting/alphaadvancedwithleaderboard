const nodemailer = require('nodemailer');
const logger = require('../utils/logger');
require('dotenv').config();
class MailService {
    constructor() {
        
        this.transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        
        // Verify connection configuration
        this.verifyConnection();
    }

    async verifyConnection() {
        try {
            await this.transporter.verify();
            logger.info('Email service connected successfully');
        } catch (error) {
            logger.error('Email service connection failed:', error);
        }
    }

    async sendOTP(email, otp, type = 'registration') {
        const templates = {
            registration: {
                subject: 'Verify Your Account - Alpha Knowledge',
                title: 'Account Verification',
                message: 'Please use this OTP to verify your account:'
            },
            password_reset: {
                subject: 'Reset Your Password - Alpha Knowledge',
                title: 'Password Reset',
                message: 'Please use this OTP to reset your password:'
            },
            email_change: {
                subject: 'Verify Email Change - Alpha Knowledge',
                title: 'Email Change Verification',
                message: 'Please use this OTP to verify your new email:'
            }
        };

        const template = templates[type] || templates.registration;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
                    .otp-box { background: white; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #667eea; border: 2px dashed #667eea; border-radius: 10px; margin: 20px 0; }
                    .footer { color: #666; font-size: 14px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Alpha Knowledge</h1>
                        <h2>${template.title}</h2>
                    </div>
                    <div class="content">
                        <p>Hello,</p>
                        <p>${template.message}</p>
                        <div class="otp-box">${otp}</div>
                        <p>This OTP will expire in <strong>10 minutes</strong>.</p>
                        <p>If you didn't request this, please ignore this email or contact support.</p>
                        <div class="footer">
                            <p>Best regards,<br>Alpha Knowledge Team</p>
                            <p><small>This is an automated message, please do not reply.</small></p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;

        try {
            await this.transporter.sendMail({
                from: `"Alpha Knowledge" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: template.subject,
                html: html
            });
            
            logger.info(`OTP email sent successfully to ${email}`);
            return { success: true, message: 'OTP sent successfully' };
        } catch (error) {
            logger.error('OTP email sending failed:', error);
            return { success: false, message: 'Failed to send OTP email' };
        }
    }

    async sendWelcomeEmail(email, name) {
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
                    .features { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; }
                    .feature-item { margin: 10px 0; padding: 10px; border-left: 4px solid #667eea; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome to Alpha Knowledge! 🎉</h1>
                    </div>
                    <div class="content">
                        <p>Hi <strong>${name}</strong>,</p>
                        <p>Welcome to Alpha Knowledge - your comprehensive CS education platform!</p>
                        <div class="features">
                            <h3>What you can do:</h3>
                            <div class="feature-item">📚 Access structured programming courses</div>
                            <div class="feature-item">💡 Solve challenging coding problems</div>
                            <div class="feature-item">👨‍🏫 Get mentorship and guidance</div>
                            <div class="feature-item">🏆 Earn XP and track your progress</div>
                            <div class="feature-item">📝 Take notes and save your solutions</div>
                        </div>
                        <p>Start your coding journey today and unlock your potential!</p>
                        <p>Happy coding! 🚀</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        try {
            await this.transporter.sendMail({
                from: `"Alpha Knowledge" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: 'Welcome to Alpha Knowledge Platform! 🎉',
                html: html
            });
            
            logger.info(`Welcome email sent to ${email}`);
            return { success: true };
        } catch (error) {
            logger.error('Welcome email failed:', error);
            return { success: false };
        }
    }

    async sendBatchInvitation(email, mentorName, batchName, joinLink) {
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
                    .join-button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>You're Invited! 📚</h1>
                    </div>
                    <div class="content">
                        <p>Hello!</p>
                        <p><strong>${mentorName}</strong> has invited you to join the batch: <strong>${batchName}</strong></p>
                        <p>Click the button below to join:</p>
                        <a href="${joinLink}" class="join-button">Join Batch</a>
                        <p>Or copy and paste this link: ${joinLink}</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        try {
            await this.transporter.sendMail({
                from: `"Alpha Knowledge" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: `Invitation to join ${batchName} - Alpha Knowledge`,
                html: html
            });
            
            return { success: true };
        } catch (error) {
            logger.error('Batch invitation email failed:', error);
            return { success: false };
        }
    }
}

module.exports = new MailService();
