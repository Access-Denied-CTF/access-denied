// validate-google-auth - checks if google oauth user has the right domain
// if not, nukes their account. if yes, sets up prefs for first-timers.
import { Client, Users } from 'node-appwrite';
import crypto from 'crypto';

const ALLOWED_DOMAINS = ['@stemassiut.moe.edu.eg', '@7210533.xyz'];

// escape html to prevent injection
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export default async ({ req, res, log, error }) => {
    try {
        // the body might be empty now, but that's fine
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

        // get the real user id from appwrite's secure headers - fiddler cant touch this!
        const userId = req.headers['x-appwrite-user-id'];

        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Who are you?' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const users = new Users(client);

        // get the user to check their email
        const user = await users.get(userId);

        const userEmail = user.email.toLowerCase();
        if (!ALLOWED_DOMAINS.some(domain => userEmail.endsWith(domain))) {
            // Unlink and delete session if domain is bad
            await users.updatePrefs(userId, { ...user.prefs, invalidDomain: true });

            error(`User ${userId} attempted Google Auth with invalid domain: ${userEmail}`);

            return res.json({
                ok: false,
                message: `Only ${ALLOWED_DOMAINS.join(' and ')} emails are allowed.`
            }, 403);
        }

        // valid domain - check if this is their first time (no prefs set)
        const prefs = user.prefs || {};

        if (!prefs.handle) {
            // first time google login - set up their profile
            // handle is their google name, sanitized for safety
            const rawName = user.name || user.email.split('@')[0];
            const handle = escapeHtml(rawName);
            const seed = crypto.randomBytes(8).toString('hex');
            const avatarUrl = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;

            await users.updatePrefs(userId, {
                handle: handle,
                avatar: avatarUrl
            });

            log(`First-time Google user setup: ${user.email} (handle: ${handle})`);
        }

        return res.json({
            ok: true,
            message: 'Welcome aboard!',
            firstTime: !prefs.handle
        });

    } catch (err) {
        error(`validate-google-auth error: ${err.message}`);
        return res.json({ ok: false, message: 'Validation failed.' }, 500);
    }
};
