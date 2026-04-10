// attempts to recharge wallet via card transaction
import { Client, Databases, Users, Query } from 'node-appwrite';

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

// main handler - validates request and processes card recharge
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { amount } = body;

        if (!amount || typeof amount !== 'number' || amount <= 0) {
            return res.json({ ok: false, message: 'Invalid recharge amount.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        const { entityId, entityType } = await resolveEntity(users, userId, log);

        const walletDocs = await databases.listDocuments(PHASE_DB, 'wallets', [
            Query.equal('entity_id', [entityId])
        ]);

        if (walletDocs.total === 0) {
            return res.json({ ok: false, message: 'Wallet not found.' }, 404);
        }

        const wallet = walletDocs.documents[0];
        log(`recharge attempt for ${entityType} ${entityId}: $${amount} on card ending ${wallet.card_last_four}`);

        return res.json({ ok: false, message: 'Transaction declined. Insufficient card funds.' });

    } catch (err) {
        error(`3-recharge-balance error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
