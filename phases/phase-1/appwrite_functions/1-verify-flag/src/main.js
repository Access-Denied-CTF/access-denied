// checks a submitted flag against the expected value for phase 1
import { Client, Databases, Users, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const PHASE_ONE_DB = 'PhaseOne';
const FLAGS_COLLECTION = 'flags';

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

        if (phase !== 1) {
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
        const currentStatus = progressDoc.phase_1_status || 'locked';

        if (currentStatus === 'completed') {
            return res.json({ ok: true, correct: true, message: 'Phase already completed.' });
        }

        if (currentStatus !== 'started') {
            return res.json({ ok: false, message: 'Phase not started yet.' });
        }

        const flagDocs = await databases.listDocuments(PHASE_ONE_DB, FLAGS_COLLECTION, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        if (flagDocs.total === 0) {
            return res.json({ ok: false, message: 'No flag record found. Try resetting the sandbox.' });
        }

        const expectedFlag = flagDocs.documents[0].flag_value;
        const submittedFlag = flag.trim();

        if (submittedFlag.toLowerCase() !== expectedFlag.toLowerCase()) {
            log(`Incorrect flag attempt from ${entityType} ${entityId}`);
            return res.json({ ok: true, correct: false, message: 'Incorrect flag. Try again.' });
        }

        await databases.updateDocument(DB_ID, PROGRESS_COLLECTION, progressDoc.$id, {
            phase_1_status: 'completed',
            max_phase: Math.max(progressDoc.max_phase || 0, 1),
            updated_at: Date.now()
        });

        log(`Phase 1 completed by ${entityType} ${entityId}`);

        return res.json({
            ok: true,
            correct: true,
            message: 'Correct! Phase 1 completed!'
        });

    } catch (err) {
        error(`1-verify-flag error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
