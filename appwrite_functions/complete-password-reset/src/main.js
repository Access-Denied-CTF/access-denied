// complete-password-reset - verifies our custom token and updates the password
import { Client, Databases, Users, Query } from 'node-appwrite';

const DB_ID = 'auth';
const PENDING_COLLECTION = 'pending_verifications';

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        const { email, code, newPassword } = body;

        if (!email || !code || !newPassword) {
            return res.json({ ok: false, message: 'Missing required fields.' }, 400);
        }

        if (newPassword.length < 8) {
            return res.json({ ok: false, message: 'Password must be at least 8 characters.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        // find the reset token
        const docs = await databases.listDocuments(DB_ID, PENDING_COLLECTION, [
            Query.equal('email', [email.toLowerCase()])
        ]);

        if (docs.total === 0) {
            return res.json({ ok: false, message: 'Invalid or expired reset link.' }, 404);
        }

        const pending = docs.documents[0];

        // verify it's a password reset token
        if (pending.handle !== '__password_reset__') {
            return res.json({ ok: false, message: 'Invalid reset link.' }, 400);
        }

        // check expiry
        if (Date.now() > pending.expires_at) {
            await databases.deleteDocument(DB_ID, PENDING_COLLECTION, pending.$id);
            return res.json({ ok: false, message: 'Reset link expired. Please request a new one.' }, 410);
        }

        // check code
        if (pending.code !== parseInt(code)) {
            return res.json({ ok: false, message: 'Invalid reset link.' }, 401);
        }

        // find user by email
        const userList = await users.list([Query.equal('email', [email.toLowerCase()])]);
        if (userList.total === 0) {
            return res.json({ ok: false, message: 'User not found.' }, 404);
        }

        const user = userList.users[0];

        // update the password
        await users.updatePassword(user.$id, newPassword);

        // clean up
        await databases.deleteDocument(DB_ID, PENDING_COLLECTION, pending.$id);

        log(`Password reset completed for: ${email}`);
        return res.json({ ok: true, message: 'Password updated successfully! You can now log in.' });

    } catch (err) {
        error(`complete-password-reset error: ${err.message}`);
        return res.json({ ok: false, message: 'Something went wrong. Try again.' }, 500);
    }
};
