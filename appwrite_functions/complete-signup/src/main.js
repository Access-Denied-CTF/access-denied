// complete-signup - verifies code and creates the actual user account
import { Client, Databases, Users, ID, Query } from 'node-appwrite';

const DB_ID = 'auth';
const PENDING_COLLECTION = 'pending_verifications';

export default async ({ req, res, log, error }) => {
    try {
        const body = JSON.parse(req.body || '{}');
        const { email, code } = body;

        if (!email || !code) {
            return res.json({ ok: false, message: 'Missing email or code.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        // find pending verification
        const docs = await databases.listDocuments(DB_ID, PENDING_COLLECTION, [
            Query.equal('email', [email.toLowerCase()])
        ]);

        if (docs.total === 0) {
            return res.json({ ok: false, message: 'No pending verification found. Please sign up again.' }, 404);
        }

        const pending = docs.documents[0];

        // check expiry
        if (Date.now() > pending.expires_at) {
            await databases.deleteDocument(DB_ID, PENDING_COLLECTION, pending.$id);
            return res.json({ ok: false, message: 'Code expired. Please sign up again.' }, 410);
        }

        // check code
        if (pending.code !== parseInt(code)) {
            return res.json({ ok: false, message: 'Invalid code. Try again.' }, 401);
        }

        // generate a random avatar using dicebear
        const seed = Math.random().toString(36).substring(2, 10);
        const avatarUrl = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;

        // create the user with the pre-hashed argon2 password
        const user = await users.createArgon2User(
            ID.unique(),
            email.toLowerCase(),
            pending.password,
            pending.handle
        );

        // set prefs (handle and avatar)
        await users.updatePrefs(user.$id, {
            handle: pending.handle,
            avatar: avatarUrl
        });

        // mark email as verified since they proved it with the code
        await users.updateEmailVerification(user.$id, true);

        // clean up - delete the pending verification
        await databases.deleteDocument(DB_ID, PENDING_COLLECTION, pending.$id);

        log(`User created: ${email} (handle: ${pending.handle})`);
        return res.json({ ok: true, message: 'Account created! You can now log in.' });

    } catch (err) {
        error(`complete-signup error: ${err.message}`);

        // user already exists probably
        if (err.code === 409) {
            return res.json({ ok: false, message: 'An account with this email already exists.' }, 409);
        }

        return res.json({ ok: false, message: 'Something went wrong creating your account.' }, 500);
    }
};
