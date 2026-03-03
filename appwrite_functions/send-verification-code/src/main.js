// send-verification-code - validates domain, rate limits, sends 6-digit code via smtp
import { Client, Databases, ID, Query } from 'node-appwrite';
import argon2 from 'argon2';
import nodemailer from 'nodemailer';

const DB_ID = 'auth';
const PENDING_COLLECTION = 'pending_verifications';
const RATE_COLLECTION = 'rate_limits';
const ALLOWED_DOMAIN = '@stemassiut.moe.edu.eg';
const MAX_REQUESTS = 3;
const WINDOW_MINUTES = 10;
const CODE_EXPIRY_MINUTES = 15;

export default async ({ req, res, log, error }) => {
    try {
        const body = JSON.parse(req.body || '{}');
        const { email, handle, password } = body;

        // basic validation
        if (!email || !handle || !password) {
            return res.json({ ok: false, message: 'Missing required fields.' }, 400);
        }

        // domain check
        if (!email.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
            return res.json({ ok: false, message: `Only ${ALLOWED_DOMAIN} emails are allowed.` }, 403);
        }

        // setup appwrite client with server key
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        // rate limit check + hash password in parallel (both are independent)
        const [_, hashedPassword] = await Promise.all([
            checkRateLimit(databases, email.toLowerCase(), 'verify'),
            argon2.hash(password)
        ]);

        // generate a 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000);
        const expiresAt = Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000;

        // delete old pending verifications + create transporter concurrently
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT),
            secure: process.env.SMTP_PORT === '465',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        const existing = await databases.listDocuments(DB_ID, PENDING_COLLECTION, [
            Query.equal('email', [email.toLowerCase()])
        ]);

        // delete old docs in parallel if any
        if (existing.documents.length > 0) {
            await Promise.all(
                existing.documents.map(doc =>
                    databases.deleteDocument(DB_ID, PENDING_COLLECTION, doc.$id)
                )
            );
        }

        // store the pending verification
        await databases.createDocument(DB_ID, PENDING_COLLECTION, ID.unique(), {
            email: email.toLowerCase(),
            code: code,
            expires_at: expiresAt,
            handle: handle,
            password: hashedPassword
        });

        // send the email
        await transporter.sendMail({
            from: `"Access Denied? CTF" <${process.env.SMTP_FROM_EMAIL}>`,
            to: email,
            subject: 'Your Verification Code - Access Denied?',
            html: buildVerificationEmail(code, handle)
        });

        log(`Verification code sent to ${email}`);
        return res.json({ ok: true, message: 'Verification code sent! Check your inbox.' });

    } catch (err) {
        error(`send-verification-code error: ${err.message}`);

        if (err.message.includes('Too many requests')) {
            return res.json({ ok: false, message: err.message }, 429);
        }

        return res.json({ ok: false, message: 'Something went wrong. Try again.' }, 500);
    }
};

// rate limiter by email
async function checkRateLimit(databases, email, action) {
    const docs = await databases.listDocuments(DB_ID, RATE_COLLECTION, [
        Query.equal('email', [email]),
        Query.equal('action', [action])
    ]);

    const now = Date.now();
    const windowMs = WINDOW_MINUTES * 60 * 1000;

    if (docs.total > 0) {
        const doc = docs.documents[0];
        const timeSince = now - doc.last_request_time;

        if (timeSince < windowMs) {
            if (doc.count >= MAX_REQUESTS) {
                throw new Error('Too many requests. Please wait a few minutes before trying again.');
            }
            await databases.updateDocument(DB_ID, RATE_COLLECTION, doc.$id, {
                count: doc.count + 1,
                last_request_time: now
            });
        } else {
            // window expired, reset
            await databases.updateDocument(DB_ID, RATE_COLLECTION, doc.$id, {
                count: 1,
                last_request_time: now
            });
        }
    } else {
        await databases.createDocument(DB_ID, RATE_COLLECTION, ID.unique(), {
            email,
            action,
            count: 1,
            last_request_time: now
        });
    }
}

// clean email template matching our website style
function buildVerificationEmail(code, handle) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background-color:#f8f8f8;font-family:'Segoe UI',Arial,sans-serif;">
        <div style="max-width:520px;margin:40px auto;background:white;border:3px solid #4c0900;border-radius:16px;overflow:hidden;">

            <!-- header with clean branding -->
            <div style="padding:28px 30px;border-bottom:2px solid #f0ebe6;text-align:center;">
                <h1 style="margin:0;color:#4c0900;font-size:24px;font-weight:900;letter-spacing:-1px;">Access Denied?</h1>
                <p style="margin:6px 0 0;font-size:13px;color:#8e8781;font-weight:500;">CTF Competition Platform</p>
            </div>

            <!-- body content -->
            <div style="padding:32px 30px;">
                <p style="font-size:15px;color:#333;margin:0 0 6px;">Hey <strong>${handle}</strong>,</p>
                <p style="font-size:15px;color:#666;margin:0 0 24px;line-height:1.5;">Use the code below to verify your email address and complete your registration.</p>

                <!-- verification code -->
                <div style="text-align:center;margin:0 0 24px;">
                    <div style="display:inline-block;background:#f8f8f8;border:2px solid #4c0900;border-radius:10px;padding:18px 36px;font-size:32px;font-weight:900;letter-spacing:8px;color:#da3533;">
                        ${code}
                    </div>
                </div>

                <p style="font-size:13px;color:#8e8781;text-align:center;margin:0;line-height:1.5;">This code expires in ${CODE_EXPIRY_MINUTES} minutes.<br>Do not share this code with anyone.</p>
            </div>

            <!-- footer -->
            <div style="background:#f8f8f8;padding:18px 30px;text-align:center;border-top:1px solid #e8e3de;">
                <p style="margin:0;font-size:12px;color:#8e8781;">Access Denied CTF &copy; 2026</p>
            </div>
        </div>
    </body>
    </html>`;
}
