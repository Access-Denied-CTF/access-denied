// upsert-progress - creates or updates the progress row for a user or team
// phase can only go UP never down (anti-cheat)
import { Client, Databases, Teams, Users, ID, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const MAX_PHASE = 4;

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { entityId, entityType, phase } = body;

        // validate inputs
        if (!entityId || !entityType || phase === undefined) {
            return res.json({ ok: false, message: 'Missing required fields.' }, 400);
        }

        if (!['user', 'team'].includes(entityType)) {
            return res.json({ ok: false, message: 'Invalid entity type. Must be "user" or "team".' }, 400);
        }

        const phaseNum = parseInt(phase);
        if (isNaN(phaseNum) || phaseNum < 0 || phaseNum > MAX_PHASE) {
            return res.json({ ok: false, message: `Phase must be between 0 and ${MAX_PHASE}.` }, 400);
        }

        // grab real user from secure headers
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Log in first.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const teams = new Teams(client);
        const users = new Users(client);

        // security: verify the user has the right to update this entity
        if (entityType === 'user') {
            // user can only update their own progress
            if (entityId !== userId) {
                return res.json({ ok: false, message: 'You can only update your own progress.' }, 403);
            }
            // also verify they are NOT in a team (team progress takes priority)
            try {
                const memberships = await users.listMemberships(userId);
                if (memberships.total > 0) {
                    return res.json({ ok: false, message: 'You are in a team. Use team progress instead.' }, 403);
                }
            } catch (e) {
                log(`Could not check memberships for user ${userId}: ${e.message}`);
            }
        } else if (entityType === 'team') {
            // verify the user is actually in this team
            try {
                const memberships = await teams.listMemberships(entityId);
                const isMember = memberships.memberships.some(m => m.userId === userId);
                if (!isMember) {
                    return res.json({ ok: false, message: 'You are not a member of this team.' }, 403);
                }
            } catch (e) {
                return res.json({ ok: false, message: 'Team not found.' }, 404);
            }
        }

        // check if row already exists
        const existing = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        const now = Date.now();

        if (existing.total > 0) {
            const doc = existing.documents[0];

            // phase can only go UP - this is the anti-cheat magic
            if (phaseNum <= doc.max_phase) {
                return res.json({
                    ok: true,
                    message: `Already at phase ${doc.max_phase}. No update needed.`,
                    max_phase: doc.max_phase
                });
            }

            // update the row
            await databases.updateDocument(DB_ID, PROGRESS_COLLECTION, doc.$id, {
                max_phase: phaseNum,
                updated_at: now
            });

            log(`Progress updated for ${entityType} ${entityId}: phase ${doc.max_phase} -> ${phaseNum}`);

            return res.json({
                ok: true,
                message: `Progress updated to phase ${phaseNum}!`,
                max_phase: phaseNum
            });
        } else {
            // create new progress row
            await databases.createDocument(DB_ID, PROGRESS_COLLECTION, ID.unique(), {
                entity_id: entityId,
                entity_type: entityType,
                max_phase: phaseNum,
                updated_at: now
            });

            log(`Progress row created for ${entityType} ${entityId}: phase ${phaseNum}`);

            return res.json({
                ok: true,
                message: `Progress created at phase ${phaseNum}!`,
                max_phase: phaseNum
            });
        }

    } catch (err) {
        error(`upsert-progress error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
