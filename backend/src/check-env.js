import 'dotenv/config';
import { MongoClient } from 'mongodb';
import nodemailer from 'nodemailer';

const env = process.env;
const timeout = 12000;
async function check(service, keys, run) {
    const missing = keys.filter((key) => !env[key]?.trim());
    if (missing.length) {
        console.log(service, 'skipped, missing', missing.join(', '));
        return;
    }
    try {
        console.log(service, await run());
    } catch (error) {
        // Provider error messages and URLs can contain credentials.
        const code =
            error.cause?.code ||
            error.cause?.cause?.code ||
            error.responseCode ||
            error.code ||
            error.name;
        console.error(
            service,
            'failed',
            /^[A-Za-z0-9_]+$/.test(code) ? code : 'connection error'
        );
        process.exitCode = 1;
    }
}

async function get(url, headers = {}) {
    const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(timeout),
        redirect: 'error',
    });
    if (!response.ok)
        throw Object.assign(new Error(), { code: response.status });
    return response.json();
}

await Promise.all([
    check('MongoDB', ['MONGODB_URI'], async () => {
        const client = new MongoClient(env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        try {
            const db = client.db();
            await db.command({ ping: 1 });
            const hello = await db.command({ hello: 1 });
            if (!hello.setName && hello.msg !== 'isdbgrid')
                throw Object.assign(new Error(), {
                    code: 'ReplicaSetRequired',
                });
            return 'connected, transactions supported';
        } finally {
            await client.close();
        }
    }),
    check('Gemini', ['GEMINI_API_KEY'], async () => {
        const model = await get(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash',
            { 'x-goog-api-key': env.GEMINI_API_KEY }
        );
        if (!model.supportedGenerationMethods?.includes('generateContent'))
            throw Object.assign(new Error(), { code: 'ModelUnavailable' });
        return 'model metadata available';
    }),
    check('OpenWeatherMap', ['WEATHER_API_KEY'], async () => {
        const query = new URLSearchParams({
            q: 'Patna,IN',
            appid: env.WEATHER_API_KEY,
            units: 'metric',
        });
        const weather = await get(
            'https://api.openweathermap.org/data/2.5/weather?' + query
        );
        if (!Number.isFinite(weather.main?.temp)) throw new Error();
        return 'weather returned';
    }),
    check('Gmail', ['EMAIL_USER', 'EMAIL_PASS'], async () => {
        const smtp = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
            connectionTimeout: timeout,
            greetingTimeout: timeout,
            socketTimeout: timeout,
        });
        await smtp.verify();
        return 'SMTP login verified';
    }),
    check(
        'Twilio',
        ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER'],
        async () => {
            const sid = env.TWILIO_ACCOUNT_SID;
            if (!/^AC[a-f0-9]{32}$/i.test(sid))
                throw Object.assign(new Error(), { code: 'InvalidSID' });
            const query = new URLSearchParams({
                PhoneNumber: env.TWILIO_PHONE_NUMBER,
            });
            const auth = Buffer.from(
                sid + ':' + env.TWILIO_AUTH_TOKEN
            ).toString('base64');
            const result = await get(
                'https://api.twilio.com/2010-04-01/Accounts/' +
                    sid +
                    '/IncomingPhoneNumbers.json?' +
                    query,
                { Authorization: 'Basic ' + auth }
            );
            const sender = result.incoming_phone_numbers?.find(
                (n) => n.phone_number === env.TWILIO_PHONE_NUMBER
            );
            if (!sender?.capabilities?.sms)
                throw Object.assign(new Error(), { code: 'CheckSMSSender' });
            return 'SMS sender verified';
        }
    ),
]);
