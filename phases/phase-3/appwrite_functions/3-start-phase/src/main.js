// starts phase 3 by creating a wallet for the entity
import { Client, Databases, Users, ID, Query } from 'node-appwrite';

const DB = 'fair';
const PROGRESS = 'progress';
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

// generates a deterministic 4-digit card number from entity id
function generateCardLastFour(entityId) {
    let hash = 0;
    for (let i = 0; i < entityId.length; i++) {
        hash = ((hash << 5) - hash + entityId.charCodeAt(i)) | 0;
    }
    return String(Math.abs(hash) % 10000).padStart(4, '0');
}

// derives card holder name from user account
async function getCardHolder(users, userId, log) {
    try {
        const user = await users.get(userId);
        if (user.name && user.name.trim()) {
            return user.name.trim().toUpperCase().slice(0, 22);
        }
    } catch (e) {
        log(`could not fetch user name: ${e.message}`);
    }
    return 'REEF CUSTOMER';
}

// main handler - validates state, creates wallet, updates progress
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const isReset = body.reset === true;
        const phase = parseInt(body.phase);
        if (phase !== 3) {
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
            const docs = await databases.listDocuments(DB, PROGRESS, [
                Query.equal('entity_id', [entityId]),
                Query.equal('entity_type', [entityType])
            ]);
            if (docs.total > 0) {
                progressDoc = docs.documents[0];
            }
        } catch (e) {
            log(`could not fetch progress: ${e.message}`);
        }

        const phase2Status = progressDoc ? (progressDoc.phase_2_status || 'locked') : 'locked';
        if (phase2Status !== 'completed') {
            return res.json({ ok: false, message: 'You must complete Phase 2 first.' });
        }

        const currentStatus = progressDoc ? (progressDoc.phase_3_status || 'locked') : 'locked';

        if (currentStatus === 'completed') {
            return res.json({ ok: false, message: 'Phase already completed.' });
        }

        if (currentStatus === 'started' && !isReset) {
            return res.json({ ok: true, alreadyStarted: true });
        }

        if (isReset) {
            const collections = ['wallets', 'orders', 'checkout-sessions'];
            for (const col of collections) {
                try {
                    const existing = await databases.listDocuments(PHASE_DB, col, [
                        Query.equal('entity_id', [entityId])
                    ]);
                    for (const doc of existing.documents) {
                        await databases.deleteDocument(PHASE_DB, col, doc.$id);
                    }
                } catch (e) {
                    log(`could not clean ${col}: ${e.message}`);
                }
            }
        }

        const cardLastFour = generateCardLastFour(entityId);
        const cardHolder = await getCardHolder(users, userId, log);

        await databases.createDocument(PHASE_DB, 'wallets', ID.unique(), {
            entity_id: entityId,
            entity_type: entityType,
            balance: 155,
            card_last_four: cardLastFour,
            card_holder: cardHolder
        });

        if (!progressDoc) {
            await databases.createDocument(DB, PROGRESS, ID.unique(), {
                entity_id: entityId,
                entity_type: entityType,
                max_phase: 2,
                phase_1_status: 'completed',
                phase_2_status: 'completed',
                phase_3_status: 'started',
                updated_at: Date.now()
            });
        } else if (progressDoc.phase_3_status !== 'started') {
            await databases.updateDocument(DB, PROGRESS, progressDoc.$id, {
                phase_3_status: 'started',
                updated_at: Date.now()
            });
        }

        log(`Phase 3 started for ${entityType} ${entityId}`);

        return res.json({ ok: true });

    } catch (err) {
        error(`3-start-phase error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
