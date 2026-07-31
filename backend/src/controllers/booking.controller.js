import nodemailer from 'nodemailer';
import twilio from 'twilio';

export async function sendBookingNotifications(
    owner,
    renter,
    machine,
    booking
) {
    const {
        EMAIL_USER,
        EMAIL_PASS,
        TWILIO_ACCOUNT_SID,
        TWILIO_AUTH_TOKEN,
        TWILIO_PHONE_NUMBER,
    } = process.env;
    const date = booking.start_time.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
    });
    const text = `Krishi Sathi booking confirmed for ${machine.title} on ${date} IST. Total Rs ${booking.total_cost}. Renter: ${renter.full_name}.`;
    const jobs = [];
    if (EMAIL_USER && EMAIL_PASS) {
        const transport = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: EMAIL_USER, pass: EMAIL_PASS },
        });
        for (const person of [owner, renter])
            jobs.push(
                transport.sendMail({
                    from: EMAIL_USER,
                    to: person.email,
                    subject: 'Krishi Sathi booking confirmed',
                    text,
                })
            );
    }
    if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER) {
        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
        for (const { phone } of [owner, renter]) {
            const to = phone.length === 10 ? '+91' + phone : phone;
            jobs.push(
                client.messages.create({
                    from: TWILIO_PHONE_NUMBER,
                    to,
                    body: text,
                })
            );
        }
    }
    for (const result of await Promise.allSettled(jobs))
        if (result.status === 'rejected')
            console.warn('Notification failed for booking', booking.id);
}
