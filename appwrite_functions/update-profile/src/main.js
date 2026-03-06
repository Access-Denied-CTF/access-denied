// update-profile - handles name and avatar changes
// sanitizes all input before saving
import { Client, Users } from 'node-appwrite';

// strips html to prevent xss through handles
function sanitize(str) {
    return str.replace(/[^a-zA-Z0-9\s-_]/g, '').trim();
}

// validates that a url looks like a legit dicebear avatar
function isValidAvatarUrl(url) {
    try {
        const parsed = new URL(url);
        return parsed.hostname === 'api.dicebear.com' && parsed.pathname.includes('bottts-neutral');
    } catch {
        return false;
    }
}

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { handle, avatarBase64, isRandomAvatar } = body;

        // get the real user id from appwrite's secure headers - no spoofing possible!
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Who are you?' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const users = new Users(client);

        // get current user
        let user;
        try {
            user = await users.get(userId);
        } catch (e) {
            return res.json({ ok: false, message: 'User not found.' }, 404);
        }

        let finalAvatarUrl = user.prefs?.avatar || '';

        // handle avatar update - only allow dicebear URLs
        if (isRandomAvatar && avatarBase64) {
            if (!isValidAvatarUrl(avatarBase64)) {
                return res.json({ ok: false, message: 'Invalid avatar URL.' }, 400);
            }
            finalAvatarUrl = avatarBase64;
            log(`Saved random dicebear avatar for ${userId}`);
        }

        // sanitize handle and enforce length limits
        let newHandle = sanitize(handle || user.name || 'Hacker');
        if (newHandle.length < 1) newHandle = 'Hacker';
        if (newHandle.length > 64) newHandle = newHandle.substring(0, 64);

        if (newHandle !== user.name) {
            await users.updateName(userId, newHandle);
        }

        // update preferences
        await users.updatePrefs(userId, {
            ...user.prefs,
            handle: newHandle,
            avatar: finalAvatarUrl
        });

        return res.json({
            ok: true,
            message: 'Profile updated successfully!',
            avatar: finalAvatarUrl,
            handle: newHandle
        });

    } catch (err) {
        error(`update-profile error: ${err.message}`);
        return res.json({ ok: false, message: 'Failed to update profile. ' + err.message }, 500);
    }
};
