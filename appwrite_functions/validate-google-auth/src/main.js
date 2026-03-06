// checks google oauth user's email domain and sets up profile on first login
import { Client, Users } from 'node-appwrite';
import crypto from 'crypto';

const ALLOWED_DOMAINS = ['@stemassiut.moe.edu.eg', '@7210533.xyz'];

// strips html entities to prevent injection
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// main handler - rejects bad domains, initializes prefs for new users
export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

        const userId = req.headers['x-appwrite-user-id'];

        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Who are you?' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const users = new Users(client);

        const user = await users.get(userId);

        const userEmail = user.email.toLowerCase();
        if (!ALLOWED_DOMAINS.some(domain => userEmail.endsWith(domain))) {
            await users.updatePrefs(userId, { ...user.prefs, invalidDomain: true });

            error(`User ${userId} attempted Google Auth with invalid domain: ${userEmail}`);

            return res.json({
                ok: false,
                message: `Only ${ALLOWED_DOMAINS.join(' and ')} emails are allowed.`
            }, 403);
        }

        const prefs = user.prefs || {};

        if (!prefs.handle) {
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
