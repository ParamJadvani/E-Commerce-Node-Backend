import nodemailer from "nodemailer";
import crypto from "crypto";
import { VerifyEmail } from "../models/index.js";
import {
  generateToken,
  hashedString,
  verifyHashedString,
  verifyToken,
} from "../utils/index.js";
import "dotenv/config";

class EmailVerificationService {
  constructor() {
    // Validate required environment variables
    this.requiredEnvVars = [
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_NAME",
      "SMTP_USER",
      "SMTP_PASS",
      "FRONTEND_BASE_URL",
      "JWT_SECRET",
    ];

    // Ensure env vars before using them
    this._ensureEnv();

    this.transporter = this._createTransport();
    this.appName = process.env.APP_NAME || "E-Commerce";
    this.fromAddress = `"${this.appName}" <${process.env.SMTP_NAME}>`;
  }

  _ensureEnv() {
    this.requiredEnvVars.forEach((key) => {
      if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
      }
    });
  }

  _createTransport() {
    const port = parseInt(process.env.SMTP_PORT, 10);
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // Use SSL if port is 465
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Generic method to send email
  async _sendEmail(to, subject, html) {
    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to,
        subject,
        html,
      });
      return true;
    } catch (error) {
      console.error(
        `Email sending failed [${subject}]:`,
        error?.message ?? error
      );
      throw new Error(`Failed to send email: ${subject}`);
    }
  }

  // HTML template builder (improved version)
  _buildEmailTemplate({ title, greeting, body, buttonText, buttonUrl, note }) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; background-color: #f9f9f9; padding: 20px;">
      <div style="background: #ffffff; border-radius: 8px; border: 1px solid #e5e5e5; padding: 30px;">

        <!-- Title -->
        <h2 style="color: #2c3e50; font-size: 24px; margin-bottom: 15px; text-align: center;">
          ${title}
        </h2>

        <!-- Greeting -->
        <p style="font-size: 16px; color: #444; margin-bottom: 10px;">
          ${greeting}
        </p>

        <!-- Body -->
        <p style="font-size: 15px; color: #555; line-height: 1.6; margin-bottom: 20px;">
          ${body}
        </p>

        <!-- Call to Action Button -->
        <div style="text-align: center; margin: 30px 0;">
          <a href="${buttonUrl}" 
             style="background-color: #007bff; color: #ffffff; padding: 14px 28px; 
                    text-decoration: none; border-radius: 6px; font-size: 16px; 
                    font-weight: bold; display: inline-block;">
            ${buttonText}
          </a>
        </div>

        <!-- Note -->
        ${
          note
            ? `<p style="font-size: 14px; color: #777; margin-top: 15px;">${note}</p>`
            : ""
        }

        <!-- Signature -->
        <p style="color: #555; font-size: 14px; margin-top: 25px;">
          Best regards,<br>
          <strong>The ${this.appName} Team</strong>
        </p>

      </div>
    </div>
  `;
  }

  // Private: generate a new verification token and save hashed record.
  // Returns { token: <jwtToken>, recordId }
  _generateVerificationToken = async (user) => {
    // Remove previous tokens for this user
    await VerifyEmail.deleteMany({
      email: user.email,
      type: "email_verification",
    });

    // Generate raw token & hash it
    const raw = crypto.randomBytes(32).toString("hex");
    const jwtToken = generateToken({
      email: user.email,
      token: raw,
    });

    const hashedToken = await hashedString(jwtToken);

    // Save in DB
    const record = await VerifyEmail.create({
      user: user._id,
      email: user.email,
      token: hashedToken,
      type: "email_verification",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 min
    });

    return { token: jwtToken, recordId: record._id };
  };

  // Public: generate (internally) and send verification email for a user object
  sendVerificationEmail = async (user) => {
    if (!user || !user.email) {
      throw new Error(
        "User object with an email is required to send verification."
      );
    }

    const { token, recordId } = await this._generateVerificationToken(user);

    const verificationUrl = `${
      process.env.FRONTEND_BASE_URL
    }/verify-email?token=${encodeURIComponent(token)}`;

    const html = this._buildEmailTemplate({
      title: `Welcome to ${this.appName}!`,
      greeting: `Hi ${user.name || "there"},`,
      body: `Thank you for signing up! Please verify your email address by clicking the button below:`,
      buttonText: "Verify Email",
      buttonUrl: verificationUrl,
      note: `This link will expire in 15 minutes for security reasons.`,
    });

    try {
      await this._sendEmail(user.email, "Verify Your Email Address", html);
      return { success: true, token };
    } catch (err) {
      // If email send failed, remove the DB record to avoid stale tokens
      try {
        await VerifyEmail.deleteOne({ _id: recordId });
      } catch (delErr) {
        console.error(
          "Failed to remove token record after send failure:",
          delErr
        );
      }
      throw err;
    }
  };

  sendPasswordResetEmail = async (email, token, userName) => {
    const resetUrl = `${
      process.env.FRONTEND_BASE_URL
    }/reset-password?token=${encodeURIComponent(token)}`;
    const html = this._buildEmailTemplate({
      title: "Password Reset Request",
      greeting: `Hi ${userName},`,
      body: `We received a request to reset your password. Click the button below to create a new one:`,
      buttonText: "Reset Password",
      buttonUrl: resetUrl,
      note: `This link will expire in 15 minutes for security reasons.`,
    });

    return this._sendEmail(email, "Reset Your Password", html);
  };

  verifyEmailToken = async (token) => {
    try {
      // verifyToken should return decoded payload (or throw if invalid)
      const decoded = verifyToken(token);

      if (!decoded) {
        return { success: false, message: "Invalid Token" };
      }

      // Find a single valid record
      const record = await VerifyEmail.findOne({
        email: decoded.email,
        type: "email_verification",
        isUsed: false,
        expiresAt: { $gt: new Date() },
      }).populate("user");

      if (!record) {
        return { success: false, message: "Invalid or expired token" };
      }

      // Compare raw token (the JWT string) with stored hash
      const match = await verifyHashedString(record.token, token);
      if (!match) {
        return { success: false, message: "Invalid or expired token" };
      }

      // Mark token as used
      record.isUsed = true;
      await record.save();

      // Mark user as verified
      record.user.isEmailVerified = true;
      await record.user.save();

      return { success: true, user: record.user };
    } catch (err) {
      console.error("verifyEmailToken error:", err?.message ?? err);
      return { success: false, message: "Invalid or expired token" };
    }
  };

  // Resend verification: generate a new token (private) and send email
  resendVerificationEmail = async (user) => {
    if (user.isEmailVerified) {
      throw new Error("Email is already verified.");
    }

    // This will internally generate a new token and send the email
    return this.sendVerificationEmail(user);
  };
}

export default EmailVerificationService;
