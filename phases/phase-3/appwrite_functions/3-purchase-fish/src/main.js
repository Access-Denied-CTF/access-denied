// handles fish purchase orders and delegates payment processing
import { Client, Databases, Users, Functions, ID, Query } from 'node-appwrite';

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

// main handler - validates inputs, creates order, triggers payment
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { fishId, quantity, checkoutSession } = body;

        if (!fishId || typeof fishId !== 'string') {
            return res.json({ ok: false, message: 'Missing fish ID.' }, 400);
        }

        if (!quantity || typeof quantity !== 'number' || quantity < 1 || !Number.isInteger(quantity)) {
            return res.json({ ok: false, message: 'Invalid quantity.' }, 400);
        }

        if (!checkoutSession || typeof checkoutSession !== 'string') {
            return res.json({ ok: false, message: 'Missing checkout session.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);
        const fns = new Functions(client);

        const { entityId, entityType } = await resolveEntity(users, userId, log);

        const sessionDocs = await databases.listDocuments(PHASE_DB, 'checkout-sessions', [
            Query.equal('session_id', [checkoutSession]),
            Query.equal('entity_id', [entityId]),
            Query.equal('active', [true])
        ]);

        if (sessionDocs.total === 0) {
            return res.json({ ok: false, message: 'Invalid or expired checkout session.' }, 403);
        }

        const productDocs = await databases.listDocuments(PHASE_DB, 'products', [
            Query.equal('fish_id', [fishId])
        ]);

        if (productDocs.total === 0) {
            return res.json({ ok: false, message: 'Product not found.' }, 404);
        }

        const product = productDocs.documents[0];
        if (!product.available) {
            return res.json({ ok: false, message: 'Product is currently unavailable.' }, 400);
        }

        const totalCost = product.price_per_kg * quantity;

        const walletDocs = await databases.listDocuments(PHASE_DB, 'wallets', [
            Query.equal('entity_id', [entityId])
        ]);

        if (walletDocs.total === 0) {
            return res.json({ ok: false, message: 'Wallet not found.' }, 404);
        }

        const wallet = walletDocs.documents[0];
        if (wallet.balance < totalCost) {
            return res.json({ ok: false, message: 'Insufficient balance.' }, 400);
        }

        const order = await databases.createDocument(PHASE_DB, 'orders', ID.unique(), {
            entity_id: entityId,
            entity_type: entityType,
            fish_id: product.fish_id,
            fish_name: product.name,
            quantity,
            total_cost: totalCost
        });

        await fns.createExecution(
            '3-process-payment',
            JSON.stringify({ entity_id: entityId, amount: totalCost }),
            false
        );

        log(`order ${order.$id} placed by ${entityType} ${entityId}: ${quantity}kg of ${product.name}`);
        return res.json({ ok: true, message: 'Order placed successfully.', orderId: order.$id });

    } catch (err) {
        error(`3-purchase-fish error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
