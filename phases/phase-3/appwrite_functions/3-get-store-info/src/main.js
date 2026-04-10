// returns store catalog, wallet, and order history
import { Client, Databases, Users, Query } from 'node-appwrite';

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

// main handler - fetches products, wallet, and orders for the entity
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);

        const { entityId, entityType } = await resolveEntity(users, userId, log);

        const progressDocs = await databases.listDocuments(DB, PROGRESS, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        if (progressDocs.total === 0) {
            return res.json({ ok: false, message: 'Phase not started.' });
        }

        const progressDoc = progressDocs.documents[0];
        if (progressDoc.phase_3_status !== 'started') {
            return res.json({ ok: false, message: 'Phase 3 not started.' });
        }

        const productsDocs = await databases.listDocuments(PHASE_DB, 'products', [
            Query.limit(100)
        ]);
        const products = productsDocs.documents.map(doc => ({
            fish_id: doc.fish_id,
            name: doc.name,
            description: doc.description,
            price_per_kg: doc.price_per_kg,
            category: doc.category,
            depth_range: doc.depth_range,
            available: doc.available,
            image_url: doc.image_url || null
        }));

        let wallet = null;
        const walletDocs = await databases.listDocuments(PHASE_DB, 'wallets', [
            Query.equal('entity_id', [entityId])
        ]);
        if (walletDocs.total > 0) {
            const w = walletDocs.documents[0];
            wallet = {
                balance: w.balance,
                card_last_four: w.card_last_four,
                card_holder: w.card_holder
            };
        }

        const orderDocs = await databases.listDocuments(PHASE_DB, 'orders', [
            Query.equal('entity_id', [entityId]),
            Query.orderDesc('$createdAt'),
            Query.limit(100)
        ]);
        const orders = orderDocs.documents.map(doc => ({
            orderId: doc.$id,
            fish_id: doc.fish_id,
            fish_name: doc.fish_name,
            quantity: doc.quantity,
            total_cost: doc.total_cost,
            created_at: doc.$createdAt
        }));

        return res.json({ ok: true, products, wallet, orders });

    } catch (err) {
        error(`3-get-store-info error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
