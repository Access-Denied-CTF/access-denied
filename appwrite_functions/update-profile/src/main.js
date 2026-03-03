import { Client, Users } from 'node-appwrite';

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        // we dont need userId from body anymore, too dangerous!
        const { handle, avatarBase64, isRandomAvatar } = body;

        // get the real user id from appwrite's secure headers - no spoofing possible here!
        const userId = req.headers['x-appwrite-user-id'];

        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Who are you?' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const users = new Users(client);

        // get current user to check auth and existing prefs
        let user;
        try {
            user = await users.get(userId);
        } catch (e) {
            return res.json({ ok: false, message: 'User not found.' }, 404);
        }

        let finalAvatarUrl = user.prefs?.avatar || '';

        // Handle avatar update
        if (isRandomAvatar && avatarBase64) {
            // avatarBase64 will actually just contain the dicebear URL in this case.
            finalAvatarUrl = avatarBase64;
            log(`Saved random dicebear avatar for ${userId}`);
        }

        // Update user name if handle changed
        const newHandle = handle || user.name || 'Hacker';
        if (newHandle !== user.name) {
            await users.updateName(userId, newHandle);
        }

        // Update preferences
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
