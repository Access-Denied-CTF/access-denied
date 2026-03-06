// starts phase 2 by generating a random api key as the flag
import { Client, Databases, Users, ID, Query } from 'node-appwrite';
import { randomBytes } from 'crypto';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const PHASE_TWO_DB = 'PhaseTwo';
const API_KEYS_COLLECTION = 'api-keys';

// generates a random api key in the format CORR-xxxxxxxx...
function generateApiKey() {
    return `CORR-${randomBytes(16).toString('hex')}`;
}

// resolves entity to team if user is in one
async function resolveEntity(users, userId, log) {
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

    return { entityId, entityType };
}

// main handler - validates state, generates api key flag, stores it and updates progress
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const isReset = body.reset === true;
        const phase = parseInt(body.phase);
        if (phase !== 2) {
            return res.json({ ok: false, message: 'Invalid phase for this function.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        const { entityId, entityType } = await resolveEntity(users, userId, log);

        let progressDoc = null;
        try {
            const docs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
                Query.equal('entity_id', [entityId]),
                Query.equal('entity_type', [entityType])
            ]);
            if (docs.total > 0) {
                progressDoc = docs.documents[0];
            }
        } catch (e) {
            log(`Could not fetch progress: ${e.message}`);
        }

        const currentStatus = progressDoc ? (progressDoc.phase_2_status || 'locked') : 'locked';

        // server-side phase gate: phase 1 must be completed before starting phase 2
        const phase1Status = progressDoc ? (progressDoc.phase_1_status || 'locked') : 'locked';
        if (phase1Status !== 'completed') {
            return res.json({ ok: false, message: 'You must complete Phase 1 first.' });
        }

        if (currentStatus === 'completed') {
            return res.json({ ok: false, message: 'Phase already completed.' });
        }

        if (currentStatus === 'started' && !isReset) {
            const existing = await databases.listDocuments(PHASE_TWO_DB, API_KEYS_COLLECTION, [
                Query.equal('entity_id', [entityId]),
                Query.equal('entity_type', [entityType])
            ]);
            if (existing.total > 0) {
                return res.json({ ok: true, alreadyStarted: true });
            }
        }

        if (isReset) {
            try {
                const existing = await databases.listDocuments(PHASE_TWO_DB, API_KEYS_COLLECTION, [
                    Query.equal('entity_id', [entityId]),
                    Query.equal('entity_type', [entityType])
                ]);
                for (const doc of existing.documents) {
                    await databases.deleteDocument(PHASE_TWO_DB, API_KEYS_COLLECTION, doc.$id);
                }
            } catch (e) {
                log(`Could not clean old api keys: ${e.message}`);
            }
        }

        const apiKey = generateApiKey();

        await databases.createDocument(PHASE_TWO_DB, API_KEYS_COLLECTION, ID.unique(), {
            entity_id: entityId,
            entity_type: entityType,
            api_key: apiKey
        });

        if (!progressDoc) {
            await databases.createDocument(DB_ID, PROGRESS_COLLECTION, ID.unique(), {
                entity_id: entityId,
                entity_type: entityType,
                max_phase: 1,
                phase_1_status: 'completed',
                phase_2_status: 'started',
                updated_at: Date.now()
            });
        } else if (progressDoc.phase_2_status !== 'started') {
            await databases.updateDocument(DB_ID, PROGRESS_COLLECTION, progressDoc.$id, {
                phase_2_status: 'started',
                updated_at: Date.now()
            });
        }

        log(`Phase 2 started for ${entityType} ${entityId}`);

        return res.json({ ok: true });

    } catch (err) {
        error(`2-start-phase error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
