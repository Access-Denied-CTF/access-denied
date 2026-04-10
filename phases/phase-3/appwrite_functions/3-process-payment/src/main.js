// internal payment processor - deducts amount from wallet
import { Client, Databases, Query } from 'node-appwrite';

const PHASE_DB = 'PhaseThree';

// main handler - reads wallet, deducts amount, updates balance
export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { entity_id, amount } = body;

        if (!entity_id || typeof amount !== 'number' || amount <= 0) {
            return res.json({ ok: false, message: 'Invalid payment parameters.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        const walletDocs = await databases.listDocuments(PHASE_DB, 'wallets', [
            Query.equal('entity_id', [entity_id])
        ]);

        if (walletDocs.total === 0) {
            return res.json({ ok: false, message: 'Wallet not found.' }, 404);
        }

        const wallet = walletDocs.documents[0];
        const newBalance = wallet.balance - amount;

        if (newBalance < 0) {
            return res.json({ ok: false, message: 'Insufficient funds.' }, 400);
        }

        await databases.updateDocument(PHASE_DB, 'wallets', wallet.$id, {
            balance: newBalance
        });

        log(`payment processed for ${entity_id}: -${amount}, new balance: ${newBalance}`);
        return res.json({ ok: true, newBalance });

    } catch (err) {
        error(`3-process-payment error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
