// manages checkout sessions for store purchases
import { Client, Databases, Users, ID, Query } from 'node-appwrite';
import { randomUUID } from 'crypto';

const PHASE_DB = 'PhaseThree';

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
        log(`could not check memberships: ${e.message}`);
    }
    return { entityId, entityType };
}

// main handler - creates or validates checkout sessions
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { action, sessionId } = body;

        if (!action || !['create', 'validate'].includes(action)) {
            return res.json({ ok: false, message: 'Invalid action. Use "create" or "validate".' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        const { entityId, entityType } = await resolveEntity(users, userId, log);

        if (action === 'create') {
            const existing = await databases.listDocuments(PHASE_DB, 'checkout-sessions', [
                Query.equal('entity_id', [entityId]),
                Query.equal('active', [true])
            ]);

            for (const doc of existing.documents) {
                await databases.updateDocument(PHASE_DB, 'checkout-sessions', doc.$id, {
                    active: false
                });
            }

            const newSessionId = randomUUID();
            await databases.createDocument(PHASE_DB, 'checkout-sessions', ID.unique(), {
                session_id: newSessionId,
                entity_id: entityId,
                entity_type: entityType,
                active: true
            });

            log(`checkout session created for ${entityType} ${entityId}`);
            return res.json({ ok: true, sessionId: newSessionId });
        }

        if (action === 'validate') {
            if (!sessionId || typeof sessionId !== 'string') {
                return res.json({ ok: false, message: 'Missing sessionId.' }, 400);
            }

            const docs = await databases.listDocuments(PHASE_DB, 'checkout-sessions', [
                Query.equal('session_id', [sessionId]),
                Query.equal('entity_id', [entityId]),
                Query.equal('active', [true])
            ]);

            const valid = docs.total > 0;
            return res.json({ ok: true, valid });
        }

    } catch (err) {
        error(`3-checkout-session error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
