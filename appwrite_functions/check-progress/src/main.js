// returns current progress for a user or their team
import { Client, Databases, Teams, Users, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';

// main handler - resolves entity, fetches progress doc, returns phase statuses
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Log in first.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);
        const teams = new Teams(client);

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

        try {
            const docs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
                Query.equal('entity_id', [entityId]),
                Query.equal('entity_type', [entityType])
            ]);

            if (docs.total > 0) {
                const doc = docs.documents[0];
                return res.json({
                    ok: true,
                    entity_id: entityId,
                    entity_type: entityType,
                    max_phase: doc.max_phase,
                    started: true,
                    updated_at: doc.updated_at,
                    phase_1_status: doc.phase_1_status || 'locked',
                    phase_2_status: doc.phase_2_status || 'locked',
                    phase_3_status: doc.phase_3_status || 'locked',
                    phase_4_status: doc.phase_4_status || 'locked'
                });
            }
        } catch (e) {
            log(`Could not fetch progress: ${e.message}`);
        }

        return res.json({
            ok: true,
            entity_id: entityId,
            entity_type: entityType,
            max_phase: 0,
            started: false,
            phase_1_status: 'locked',
            phase_2_status: 'locked',
            phase_3_status: 'locked',
            phase_4_status: 'locked'
        });

    } catch (err) {
        error(`check-progress error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
