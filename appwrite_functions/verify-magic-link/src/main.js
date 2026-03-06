// verify-magic-link - validates the token and creates session
// handles both login (existing user) and signup (new user)
import { Client, Databases, Users, ID, Query } from 'node-appwrite';
import crypto from 'crypto';

const DB_ID = 'auth';
const MAGIC_COLLECTION = 'magic_links';
const MAX_ATTEMPTS = 3;

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        const { token, email } = body;

        if (!token || !email) {
            return res.json({ ok: false, message: 'Missing required fields.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        // find the magic link doc by email
        const docs = await databases.listDocuments(DB_ID, MAGIC_COLLECTION, [
            Query.equal('email', [email.toLowerCase()]),
            Query.equal('token', [token])
        ]);

        if (docs.total === 0) {
            return res.json({ ok: false, message: 'Invalid or expired link.' }, 404);
        }

        const magicDoc = docs.documents[0];

        // check expiry
        if (Date.now() > magicDoc.expires_at) {
            await databases.deleteDocument(DB_ID, MAGIC_COLLECTION, magicDoc.$id);
            return res.json({ ok: false, message: 'Link expired. Please request a new one.' }, 410);
        }

        // check brute force attempts - 3 wrong tokens = nuke it
        if (magicDoc.attempts >= MAX_ATTEMPTS) {
            await databases.deleteDocument(DB_ID, MAGIC_COLLECTION, magicDoc.$id);
            return res.json({ ok: false, message: 'Too many failed attempts. Please request a new link.' }, 429);
        }

        // verify token matches
        if (magicDoc.token !== token) {
            // increment attempts
            await databases.updateDocument(DB_ID, MAGIC_COLLECTION, magicDoc.$id, {
                attempts: magicDoc.attempts + 1
            });
            return res.json({ ok: false, message: 'Invalid link.' }, 401);
        }

        let userId;

        if (magicDoc.type === 'signup') {
            // create the new user account
            const seed = crypto.randomBytes(8).toString('hex');
            const avatarUrl = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;

            const user = await users.create(
                ID.unique(),
                email.toLowerCase(),
                undefined, // no phone
                undefined, // no password - magic link only
                magicDoc.handle
            );

            // set prefs (handle and avatar)
            await users.updatePrefs(user.$id, {
                handle: magicDoc.handle,
                avatar: avatarUrl
            });

            // mark email as verified since they proved it via magic link
            await users.updateEmailVerification(user.$id, true);

            userId = user.$id;
            log(`User created via magic link: ${email} (handle: ${magicDoc.handle})`);

        } else {
            // login - find existing user
            const userList = await users.list([Query.equal('email', [email.toLowerCase()])]);
            if (userList.total === 0) {
                await databases.deleteDocument(DB_ID, MAGIC_COLLECTION, magicDoc.$id);
                return res.json({ ok: false, message: 'User not found.' }, 404);
            }
            userId = userList.users[0].$id;
            log(`Magic link login for: ${email}`);
        }

        // create a session token for the frontend
        const sessionToken = await users.createToken(userId);

        // clean up - delete the magic link doc
        await databases.deleteDocument(DB_ID, MAGIC_COLLECTION, magicDoc.$id);

        return res.json({
            ok: true,
            userId: sessionToken.userId,
            secret: sessionToken.secret,
            message: magicDoc.type === 'signup' ? 'Account created! Logging you in...' : 'Welcome back!'
        });

    } catch (err) {
        error(`verify-magic-link error: ${err.message}`);

        // user already exists (signup collision)
        if (err.code === 409) {
            return res.json({ ok: false, message: 'An account with this email already exists. Try logging in.' }, 409);
        }

        return res.json({ ok: false, message: 'Verification failed. Try again.' }, 500);
    }
};
