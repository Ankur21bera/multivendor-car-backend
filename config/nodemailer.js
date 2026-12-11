
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load backend/.env using the current file location
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

// Read Gmail credentials
const emailUser = process.env.EMAIL_USER?.trim();
const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, "");

if (!emailUser || !emailPass) {
  throw new Error("EMAIL_USER or EMAIL_PASS missing in backend/.env");
}

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: emailUser,
        pass: emailPass
    },
    tls: {
        minVersion: "TLSv1.2"
    }
});

// Send OTP email
export const sendOtpEmail = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: emailUser,
      to: email,
      subject: "Password Reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Password Reset</h2>
          <p>Your password reset OTP is:</p>
          <h1>${otp}</h1>
          <p>This OTP will expire in <b>1 minute</b>.</p>
          <p>If you did not request a password reset, ignore this email.</p>
        </div>
      `,
    });

    console.log("OTP email sent successfully");
  } catch (error) {
    console.log("Nodemailer Error:", error.message);
    throw error;
  }
};



