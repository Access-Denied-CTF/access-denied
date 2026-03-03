// send-magic-link - validates domain, rate limits, sends a magic link via smtp
// handles both login and signup flows
import { Client, Databases, Users, ID, Query } from 'node-appwrite';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const DB_ID = 'auth';
const MAGIC_COLLECTION = 'magic_links';
const RATE_COLLECTION = 'rate_limits';
const ALLOWED_DOMAINS = ['@stemassiut.moe.edu.eg', '@7210533.xyz'];
const MAX_REQUESTS = 3;
const WINDOW_MINUTES = 10;
const LINK_EXPIRY_MINUTES = 15;

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        const { email, handle, type } = body;

        // basic validation
        if (!email || !type) {
            return res.json({ ok: false, message: 'Missing required fields.' }, 400);
        }

        if (!['login', 'signup'].includes(type)) {
            return res.json({ ok: false, message: 'Invalid request type.' }, 400);
        }

        if (type === 'signup' && !handle) {
            return res.json({ ok: false, message: 'Handle is required for signup.' }, 400);
        }

        // domain check
        const normalizedEmail = email.toLowerCase();
        if (!ALLOWED_DOMAINS.some(domain => normalizedEmail.endsWith(domain))) {
            return res.json({ ok: false, message: `Only ${ALLOWED_DOMAINS.join(' and ')} emails are allowed.` }, 403);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        // rate limit check
        await checkRateLimit(databases, email.toLowerCase(), 'magic_link');

        // check if user exists
        const userList = await users.list([Query.equal('email', [email.toLowerCase()])]);
        const userExists = userList.total > 0;

        if (type === 'login' && !userExists) {
            // dont reveal too much, but guide them to signup
            return res.json({ ok: false, needsSignup: true, message: 'No account found. Please sign up first.' });
        }

        if (type === 'signup' && userExists) {
            return res.json({ ok: false, alreadyExists: true, message: 'An account with this email already exists.' });
        }

        // generate a crypto-secure token
        const token = crypto.randomUUID();
        const expiresAt = Date.now() + LINK_EXPIRY_MINUTES * 60 * 1000;

        // clean up any old magic links for this email
        const existing = await databases.listDocuments(DB_ID, MAGIC_COLLECTION, [
            Query.equal('email', [email.toLowerCase()])
        ]);
        if (existing.documents.length > 0) {
            await Promise.all(
                existing.documents.map(doc =>
                    databases.deleteDocument(DB_ID, MAGIC_COLLECTION, doc.$id)
                )
            );
        }

        // store the magic link token
        await databases.createDocument(DB_ID, MAGIC_COLLECTION, ID.unique(), {
            email: email.toLowerCase(),
            token: token,
            handle: type === 'signup' ? handle : null,
            type: type,
            expires_at: expiresAt,
            attempts: 0
        });

        // build the magic link url
        const siteUrl = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
        const magicLink = `${siteUrl}/login.html?token=${token}&email=${encodeURIComponent(email.toLowerCase())}`;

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

        const displayName = type === 'signup' ? escapeHtml(handle) : (userExists ? escapeHtml(userList.users[0].name || 'Hacker') : 'Hacker');

        await transporter.sendMail({
            from: `"Access Denied? CTF" <${process.env.SMTP_FROM_EMAIL}>`,
            to: email,
            subject: type === 'signup' ? 'Complete Your Registration - Access Denied?' : 'Your Login Link - Access Denied?',
            html: buildMagicLinkEmail(displayName, magicLink, type)
        });

        log(`Magic link sent to ${email} (type: ${type})`);
        return res.json({ ok: true, message: 'Magic link sent! Check your inbox.' });

    } catch (err) {
        error(`send-magic-link error: ${err.message}`);

        if (err.message.includes('Too many requests')) {
            return res.json({ ok: false, message: err.message }, 429);
        }

        return res.json({ ok: false, message: 'Something went wrong. Try again.' }, 500);
    }
};

// rate limiter by email + action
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

// escape html to prevent injection in emails
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// themed magic link email matching our website style
function buildMagicLinkEmail(name, magicLink, type) {
    const actionText = type === 'signup' ? 'complete your registration' : 'log in to your account';
    const btnText = type === 'signup' ? 'COMPLETE REGISTRATION' : 'LOG IN';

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
                <p style="font-size:15px;color:#666;margin:0 0 24px;line-height:1.5;">Click the button below to ${actionText}. This link expires in ${LINK_EXPIRY_MINUTES} minutes.</p>

                <!-- magic link button -->
                <div style="text-align:center;margin:0 0 24px;">
                    <a href="${magicLink}" style="display:inline-block;background:#da3533;color:white;padding:14px 36px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:900;border:2px solid #4c0900;letter-spacing:0.5px;">
                        ${btnText}
                    </a>
                </div>

                <p style="font-size:13px;color:#8e8781;text-align:center;margin:0 0 16px;line-height:1.5;">If you didn't request this, just ignore it.<br>Your account stays safe.</p>
                <p style="font-size:11px;color:#bbb;text-align:center;margin:0;word-break:break-all;">Or copy this link: ${magicLink}</p>
            </div>

            <!-- footer -->
            <div style="background:#f8f8f8;padding:18px 30px;text-align:center;border-top:1px solid #e8e3de;">
                <p style="margin:0;font-size:12px;color:#8e8781;">Access Denied CTF &copy; 2026</p>
            </div>
        </div>
    </body>
    </html>`;
}
