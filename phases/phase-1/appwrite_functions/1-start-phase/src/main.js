// starts phase 1 by assigning a random target and identity from the community
import { Client, Databases, Users, ID, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const PHASE_ONE_DB = 'PhaseOne';
const COMMUNITY_COLLECTION = 'community-members';
const FLAGS_COLLECTION = 'flags';

// main handler - validates state, picks random members, creates flag doc and progress
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const isReset = body.reset === true;
        const phase = parseInt(body.phase);
        if (phase !== 1) {
            return res.json({ ok: false, message: 'Invalid phase for this function.' }, 400);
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

        const currentStatus = progressDoc ? (progressDoc.phase_1_status || 'locked') : 'locked';

        if (currentStatus === 'completed') {
            return res.json({ ok: false, message: 'Phase already completed.' });
        }

        if (currentStatus === 'started' && !isReset) {
            const existing = await databases.listDocuments(PHASE_ONE_DB, FLAGS_COLLECTION, [
                Query.equal('entity_id', [entityId]),
                Query.equal('entity_type', [entityType])
            ]);
            if (existing.total > 0) {
                const flag = existing.documents[0];
                return res.json({
                    ok: true,
                    alreadyStarted: true,
                    targetUsername: flag.target_username,
                    assignedUsername: flag.assigned_username
                });
            }
        }

        if (isReset) {
            try {
                const existing = await databases.listDocuments(PHASE_ONE_DB, FLAGS_COLLECTION, [
                    Query.equal('entity_id', [entityId]),
                    Query.equal('entity_type', [entityType])
                ]);
                for (const doc of existing.documents) {
                    await databases.deleteDocument(PHASE_ONE_DB, FLAGS_COLLECTION, doc.$id);
                }
            } catch (e) {
                log(`Could not clean old flags: ${e.message}`);
            }
        }

        const allMembers = await getAllMembers(databases);
        const regularMembers = allMembers.filter(m => m.role !== 'admin');

        if (regularMembers.length < 2) {
            return res.json({ ok: false, message: 'Not enough community members available.' }, 500);
        }

        const assignedIdx = Math.floor(Math.random() * regularMembers.length);
        let targetIdx = Math.floor(Math.random() * regularMembers.length);
        while (targetIdx === assignedIdx) {
            targetIdx = Math.floor(Math.random() * regularMembers.length);
        }

        const assignedUser = regularMembers[assignedIdx];
        const targetUser = regularMembers[targetIdx];

        await databases.createDocument(PHASE_ONE_DB, FLAGS_COLLECTION, ID.unique(), {
            entity_id: entityId,
            entity_type: entityType,
            assigned_username: assignedUser.username,
            target_username: targetUser.username,
            flag_value: targetUser.recovery_phrase
        });

        if (!progressDoc) {
            await databases.createDocument(DB_ID, PROGRESS_COLLECTION, ID.unique(), {
                entity_id: entityId,
                entity_type: entityType,
                max_phase: 0,
                phase_1_status: 'started',
                updated_at: Date.now()
            });
        } else if (progressDoc.phase_1_status !== 'started') {
            await databases.updateDocument(DB_ID, PROGRESS_COLLECTION, progressDoc.$id, {
                phase_1_status: 'started',
                updated_at: Date.now()
            });
        }

        log(`Phase 1 started for ${entityType} ${entityId}. Assigned: ${assignedUser.username}, Target: ${targetUser.username}`);

        return res.json({
            ok: true,
            assignedUsername: assignedUser.username,
            targetUsername: targetUser.username
        });

    } catch (err) {
        error(`1-start-phase error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};

// paginate through all community members
async function getAllMembers(databases) {
    const members = [];
    let offset = 0;
    const limit = 100;
    while (true) {
        const batch = await databases.listDocuments(PHASE_ONE_DB, COMMUNITY_COLLECTION, [
            Query.limit(limit),
            Query.offset(offset)
        ]);
        members.push(...batch.documents);
        if (members.length >= batch.total) break;
        offset += limit;
    }
    return members;
}
