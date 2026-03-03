import { Client, Users, Storage, ID, InputFile } from 'node-appwrite';

const BUCKET_ID = 'avatars';
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { userId, handle, avatarBase64, mimeType, isRandomAvatar } = body;

        if (!userId) {
            return res.json({ ok: false, message: 'Missing user ID.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const users = new Users(client);
        const storage = new Storage(client);

        // get current user to check auth and existing prefs
        let user;
        try {
            user = await users.get(userId);
        } catch (e) {
            return res.json({ ok: false, message: 'User not found.' }, 404);
        }

        let finalAvatarUrl = user.prefs?.avatar || '';

        // Handle avatar update
        if (isRandomAvatar) {
            // Re-roll a dicebear avatar
            const seed = Math.random().toString(36).substring(2, 10);
            finalAvatarUrl = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;
            log(`Generated random dicebear avatar for ${userId}`);
        } else if (avatarBase64 && mimeType) {
            // Convert base64 to buffer
            const base64Data = avatarBase64.replace(/^data:image\/\w+;base64,/, "");
            const buffer = Buffer.from(base64Data, 'base64');

            // Validate type
            if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
                return res.json({ ok: false, message: 'Invalid image format. Only JPG, PNG, GIF, WEBP allowed.' }, 400);
            }

            // Validate size
            if (buffer.length > MAX_SIZE_BYTES) {
                return res.json({ ok: false, message: 'Image too large. Maximum size is 10MB.' }, 400);
            }

            try {
                // Upload to storage bucket as admin
                const ext = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1];
                const file = InputFile.fromBuffer(buffer, `avatar_${userId}_${Date.now()}.${ext}`);
                const uploadedFile = await storage.createFile(BUCKET_ID, ID.unique(), file);

                // Construct the view URL
                const endpoint = process.env.APPWRITE_FUNCTION_API_ENDPOINT || 'https://fra.cloud.appwrite.io/v1';
                const projectId = process.env.APPWRITE_FUNCTION_PROJECT_ID || 'access-denied-competition';

                finalAvatarUrl = `${endpoint}/storage/buckets/${BUCKET_ID}/files/${uploadedFile.$id}/view?project=${projectId}`;
                log(`Uploaded new avatar for ${userId}: ${uploadedFile.$id}`);
            } catch (storageErr) {
                error(`Storage upload failed: ${storageErr.message}`);
                return res.json({ ok: false, message: 'Failed to save uploaded image.' }, 500);
            }
        }

        // Update user name if handle changed
        const newHandle = handle || user.name;
        if (newHandle !== user.name) {
            await users.updateName(newHandle);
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
