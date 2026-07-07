import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';


const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_PHONE_NUMBER;
const twilioClient = accountSid && authToken ? twilio(accountSid, authToken) : null;

export const sendBookingNotifications = asyncHandler(async (req, res) => {
    const { 
        renterEmail, ownerEmail, renterName, machineName, date, totalCost, 
        ownerPhone, renterPhone 
    } = req.body;

    console.log(`Sending notifications for booking: ${machineName}`);

    
    if (!renterEmail || !ownerEmail) {
        throw new ApiError(400, "Renter and Owner emails are strictly required");
    }

    const mailOptionsRenter = {
        from: `"Krishi Sathi App" <${process.env.EMAIL_USER}>`,
        to: renterEmail,
        subject: `✅ Booking Confirmed: ${machineName}`,
        html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h2 style="color: #059669;">Booking Confirmed! 🎉</h2>
            <p>Hello <b>${renterName || 'Farmer'}</b>,</p>
            <p>Your booking for <b>${machineName}</b> has been confirmed.</p>
            <hr>
            <p><b>Date:</b> ${date}</p>
            <p><b>Total Cost:</b> ₹${totalCost}</p>
            <hr>
            <p>The owner has been notified. They will contact you shortly.</p>
        </div>
      `
    };

    const mailOptionsOwner = {
        from: `"Krishi Sathi App" <${process.env.EMAIL_USER}>`,
        to: ownerEmail,
        subject: 'New Booking Request!',
        html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h2 style="color: #2563eb;">New Order Received!</h2>
            <p>Hello Owner,</p>
            <p><b>${renterName || 'A farmer'}</b> has booked your <b>${machineName}</b>.</p>
            <hr>
            <p><b>Date:</b> ${date}</p>
            <p><b>Earnings:</b> ₹${totalCost}</p>
            <hr>
            <p>Please get the machine ready!</p>
        </div>
      `
    };

   
    try {
        await transporter.sendMail(mailOptionsRenter);
        await transporter.sendMail(mailOptionsOwner);
        console.log("Emails sent successfully to both parties.");
    } catch (error) {
        console.error("Nodemailer Error:", error);
        throw new ApiError(500, "Failed to send emails. Check your Email App Password.");
    }

   
    if (twilioClient && twilioNumber) {
        
        if (ownerPhone) {
            try {
                await twilioClient.messages.create({
                    body: `Krishi Sathi: Great news! Your ${machineName} was booked by ${renterName || 'a user'} for ${date}. Expected earnings: Rs ${totalCost}.`,
                    from: twilioNumber,
                    to: ownerPhone
                });
                console.log("Twilio SMS sent to Owner.");
            } catch (smsError) {
                console.error("Twilio Owner SMS failed:", smsError.message);
            }
        }

        
        if (renterPhone) {
            try {
                await twilioClient.messages.create({
                    body: `Krishi Sathi: Hi ${renterName || 'Farmer'}, your booking for ${machineName} on ${date} is confirmed! Cost: Rs ${totalCost}.`,
                    from: twilioNumber,
                    to: renterPhone
                });
                console.log("Twilio SMS sent to Renter.");
            } catch (smsError) {
                console.error("Twilio Renter SMS failed:", smsError.message);
            }
        }
    } else {
        console.log("Twilio credentials missing. SMS skipped.");
    }

    return res.status(200).json(
        new ApiResponse(200, null, "Booking confirmed! Emails sent (and SMS if available).")
    );
});