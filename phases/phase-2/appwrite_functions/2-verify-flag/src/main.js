// checks a submitted flag against the stored api key for phase 2
import { Client, Databases, Users, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const PHASE_TWO_DB = 'PhaseTwo';
const API_KEYS_COLLECTION = 'api-keys';

// main handler - validates flag submission, marks phase complete on match
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { flag } = body;
        const phase = parseInt(body.phase);

        if (phase !== 2) {
            return res.json({ ok: false, message: 'Invalid phase for this function.' }, 400);
        }

        if (!flag || typeof flag !== 'string') {
            return res.json({ ok: false, message: 'Missing flag value.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        let entityId = userId;
        let entityType = 'user';

        try {
            const memberships = await users.listMemberships(userId);
            if (memberships.total > 0) {
                entityId = memberships.memberships[0].teamId;
                entityType = 'team';
            }
        } catch (e) {
            log(`Could not check memberships: ${e.message}`);
        }

        const progressDocs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        if (progressDocs.total === 0) {
            return res.json({ ok: false, message: 'Phase not started.' });
        }

        const progressDoc = progressDocs.documents[0];
        const currentStatus = progressDoc.phase_2_status || 'locked';

        if (currentStatus === 'completed') {
            return res.json({ ok: true, correct: true, message: 'Phase already completed.' });
        }

        if (currentStatus !== 'started') {
            return res.json({ ok: false, message: 'Phase not started yet.' });
        }

        const keyDocs = await databases.listDocuments(PHASE_TWO_DB, API_KEYS_COLLECTION, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        if (keyDocs.total === 0) {
            return res.json({ ok: false, message: 'No API key record found. Try resetting the sandbox.' });
        }

        const expectedKey = keyDocs.documents[0].api_key;
        const submittedFlag = flag.trim();

        if (submittedFlag !== expectedKey) {
            log(`Incorrect flag attempt from ${entityType} ${entityId}`);
            return res.json({ ok: true, correct: false, message: 'Incorrect flag. Try again.' });
        }

        await databases.updateDocument(DB_ID, PROGRESS_COLLECTION, progressDoc.$id, {
            phase_2_status: 'completed',
            max_phase: Math.max(progressDoc.max_phase || 0, 2),
            updated_at: Date.now()
        });

        log(`Phase 2 completed by ${entityType} ${entityId}`);

        return res.json({
            ok: true,
            correct: true,
            message: 'Correct! Phase 2 completed!'
        });

    } catch (err) {
        error(`2-verify-flag error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
