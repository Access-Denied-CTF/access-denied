// request-password-reset - rate limits and sends a custom recovery email
// uses our own token system instead of appwrite's createRecovery
import { Client, Databases, Users, ID, Query } from 'node-appwrite';
import nodemailer from 'nodemailer';

const DB_ID = 'auth';
const PENDING_COLLECTION = 'pending_verifications';
const RATE_COLLECTION = 'rate_limits';
const MAX_REQUESTS = 3;
const WINDOW_MINUTES = 10;
const CODE_EXPIRY_MINUTES = 15;

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        const { email } = body;

        if (!email) {
            return res.json({ ok: false, message: 'Please provide your email.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        // rate limit
        await checkRateLimit(databases, email.toLowerCase(), 'reset');

        // check if user exists (dont reveal if not)
        const userList = await users.list([Query.equal('email', [email.toLowerCase()])]);
        if (userList.total === 0) {
            log(`Password reset requested for non-existent email: ${email}`);
            return res.json({ ok: true, message: 'If the email exists, a reset link has been sent.' });
        }

        const user = userList.users[0];

        // generate 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000);
        const expiresAt = Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000;

        // delete any existing reset tokens for this email
        const existing = await databases.listDocuments(DB_ID, PENDING_COLLECTION, [
            Query.equal('email', [email.toLowerCase()])
        ]);
        for (const doc of existing.documents) {
            await databases.deleteDocument(DB_ID, PENDING_COLLECTION, doc.$id);
        }

        // store the reset token
        await databases.createDocument(DB_ID, PENDING_COLLECTION, ID.unique(), {
            email: email.toLowerCase(),
            code: code,
            expires_at: expiresAt,
            handle: '__password_reset__',
            password: '__na__'
        });

        const siteUrl = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
        const resetLink = `${siteUrl}/forgot-password.html?email=${encodeURIComponent(email.toLowerCase())}&code=${code}`;

        // send our themed email
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT),
            secure: process.env.SMTP_PORT === '465',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        await transporter.sendMail({
            from: `"Access Denied? CTF" <${process.env.SMTP_FROM_EMAIL}>`,
            to: email,
            subject: 'Password Reset - Access Denied?',
            html: buildResetEmail(user.name || 'Hacker', resetLink)
        });

        log(`Password reset email sent to ${email}`);
        return res.json({ ok: true, message: 'If the email exists, a reset link has been sent.' });

    } catch (err) {
        error(`request-password-reset error: ${err.message}`);

        if (err.message.includes('Too many requests')) {
            return res.json({ ok: false, message: err.message }, 429);
        }

        return res.json({ ok: false, message: 'Something went wrong. Try again later.' }, 500);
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

// themed email for password reset
function buildResetEmail(name, resetLink) {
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
                <p style="font-size:15px;color:#333;margin:0 0 6px;">Hey <strong>${name}</strong>,</p>
                <p style="font-size:15px;color:#666;margin:0 0 24px;line-height:1.5;">Someone requested a password reset for your account. If it was you, click the button below.</p>

                <!-- reset button -->
                <div style="text-align:center;margin:0 0 24px;">
                    <a href="${resetLink}" style="display:inline-block;background:#da3533;color:white;padding:14px 36px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:900;border:2px solid #4c0900;letter-spacing:0.5px;">
                        RESET PASSWORD
                    </a>
                </div>

                <p style="font-size:13px;color:#8e8781;text-align:center;margin:0 0 16px;line-height:1.5;">If you didn't request this, just ignore it.<br>Your password stays safe.</p>
                <p style="font-size:11px;color:#bbb;text-align:center;margin:0;word-break:break-all;">Or copy this link: ${resetLink}</p>
            </div>

            <!-- footer -->
            <div style="background:#f8f8f8;padding:18px 30px;text-align:center;border-top:1px solid #e8e3de;">
                <p style="margin:0;font-size:12px;color:#8e8781;">Access Denied CTF &copy; 2026</p>
            </div>
        </div>
    </body>
    </html>`;
}
