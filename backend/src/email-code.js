import { randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { atomic, required } from './database.js';
import { ApiError } from './utils/ApiError.js';

const derive = promisify(scrypt);
const expiresIn = 600;
const resendAfter = 60;
const invalid =
    'This code is invalid or expired. Check your latest email or request a new code.';

function message(portal, purpose, code) {
    const brand = portal === 'crop' ? 'Krishi Sathi Merchant' : 'Krishi Sathi';
    const signup = purpose === 'signup';
    const heading = signup ? 'Verify your email' : 'Reset your password';
    const description = signup
        ? 'Enter this code on the sign-up screen to finish creating your account.'
        : 'Enter this code on the password reset screen to choose a new password.';
    const warning =
        'Never share this code. If you didn’t request it, you can ignore this email.';
    return {
        subject: heading + ' · ' + brand,
        text: [
            brand,
            heading,
            description,
            code,
            'Valid for 10 minutes.',
            warning,
        ].join('\n\n'),
        html: `<!doctype html>
<html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f3f7ef;font-family:Arial,sans-serif;color:#103d2c">
<div style="display:none;max-height:0;overflow:hidden">${heading} with your one-time code. Valid for 10 minutes.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f7ef"><tr><td align="center" style="padding:30px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:white;border:1px solid #dce6dc;border-radius:22px;overflow:hidden">
<tr><td style="background:#0c3929;padding:26px 28px;border-radius:22px 22px 0 0">
<div style="font-size:23px;font-weight:bold;color:white;letter-spacing:-1px">Krishi Sathi</div>
<div style="margin-top:8px;font-size:11px;color:#dcfa82;letter-spacing:2px;font-weight:bold">${portal === 'crop' ? 'MERCHANT PORTAL' : 'SMART FARMING'}</div></td></tr>
<tr><td style="padding:30px 26px">
<h1 style="margin:0 0 12px;font-size:26px;letter-spacing:-1px">${heading}</h1>
<p style="margin:0 0 22px;color:#486253;font-size:16px;line-height:1.55">${description}</p>
<div style="text-align:center;border-radius:15px;background:#eef6e8;padding:22px 4px">
<div style="font-size:11px;letter-spacing:1.5px;color:#226444;font-weight:bold">ONE-TIME CODE</div>
<div style="font:bold 34px monospace;letter-spacing:6px;color:#103d2c;margin:12px 0">${code}</div>
<div style="font-size:14px;color:#486253">Valid for 10 minutes</div></div>
<p style="margin:24px 0 0;color:#53675b;font-size:14px;line-height:1.6">${warning}</p>
</td></tr></table>
<p style="color:#64786d;font-size:12px">${brand} · Account security</p>
</td></tr></table></body></html>`,
    };
}

export async function sendCode(req, res, portal, purpose, email, payload) {
    const { EMAIL_USER: user, EMAIL_PASS: pass } = process.env;
    const unavailable = 'We couldn’t send the code. Please try again later.';
    required(req.app.locals.mailer || (user && pass), unavailable, 503);
    const codes = req.db.collection('emailCodes');
    const key = portal + ':' + purpose + ':' + email;
    const challengeId = randomUUID();
    const code = randomInt(1_000_000).toString().padStart(6, '0');
    const hash = (await derive(code, challengeId, 32)).toString('hex');
    const now = Date.now();
    try {
        await codes.replaceOne(
            { _id: key, resendAt: { $lte: new Date(now) } },
            {
                _id: key,
                challengeId,
                hash,
                attempts: 5,
                payload,
                expires: new Date(now + expiresIn * 1000),
                resendAt: new Date(now + resendAfter * 1000),
            },
            { upsert: true }
        );
    } catch (err) {
        if (err.code === 11000)
            throw new ApiError(
                429,
                'Please wait one minute before requesting another code.'
            );
        throw err;
    }
    // Unknown recovery addresses get the same response and cooldown.
    if (payload) {
        try {
            const transport =
                req.app.locals.mailer ??
                nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user, pass },
                    connectionTimeout: 10000,
                    greetingTimeout: 10000,
                    socketTimeout: 20000,
                });
            await transport.sendMail({
                from: {
                    name: 'Krishi Sathi',
                    address: user || 'accounts@example.test',
                },
                to: email,
                ...message(portal, purpose, code),
            });
        } catch {
            await codes.deleteOne({ _id: key, challengeId });
            throw new ApiError(503, unavailable);
        }
    }
    res.status(202).json({ challengeId, expiresIn, resendAfter });
}

export async function verifyCode(req, portal, purpose, email, apply) {
    const { challengeId, code } = z
        .object({
            challengeId: z.string().uuid(),
            code: z.string().regex(/^\d{6}$/),
        })
        .parse(req.body);
    const codes = req.db.collection('emailCodes');
    const filter = { _id: portal + ':' + purpose + ':' + email, challengeId };
    // Count guesses outside the transaction so a failed check cannot roll them back.
    const entry = required(
        await codes.findOneAndUpdate(
            { ...filter, expires: { $gt: new Date() }, attempts: { $gt: 0 } },
            { $inc: { attempts: -1 } },
            { returnDocument: 'before' }
        ),
        invalid,
        400
    );
    const hash = await derive(code, challengeId, 32);
    required(
        timingSafeEqual(hash, Buffer.from(entry.hash, 'hex')) && entry.payload,
        invalid,
        400
    );
    return atomic(req.db, async (session) => {
        const consumed = await codes.deleteOne(
            { ...filter, expires: { $gt: new Date() } },
            { session }
        );
        required(consumed.deletedCount, invalid, 400);
        return apply(entry.payload, session);
    });
}
