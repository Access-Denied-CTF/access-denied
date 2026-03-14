// validates prize claim token and saves domain preference + contact info
import { Client, Databases, Query } from 'node-appwrite';

const FORMS_DB = 'forms';
const PRIZE_COLLECTION = 'phase_three_prize';
const DB = 'fair';
const PROGRESS = 'progress';

// validates domain name format (alphanumeric, hyphens, 3-63 chars)
function isValidDomainName(name) {
    if (!name || typeof name !== 'string') return false;
    return /^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])?$/.test(name.toLowerCase());
}

// main handler - validates token, checks completion, saves claim
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { token, domain_name, domain_tld, personal_email, contact_type, contact_value } = body;

        if (!token || typeof token !== 'string') {
            return res.json({ ok: false, message: 'Missing or invalid token.' }, 400);
        }

        if (!domain_name || !isValidDomainName(domain_name)) {
            return res.json({ ok: false, message: 'Invalid domain name. Use lowercase letters, numbers, and hyphens.' }, 400);
        }

        if (!domain_tld || !['online', 'tech'].includes(domain_tld)) {
            return res.json({ ok: false, message: 'Invalid TLD. Choose .online or .tech.' }, 400);
        }

        if (!personal_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal_email)) {
            return res.json({ ok: false, message: 'Invalid email address.' }, 400);
        }

        if (!contact_type || !['vodafone_cash', 'phone'].includes(contact_type)) {
            return res.json({ ok: false, message: 'Choose a contact method.' }, 400);
        }

        if (!contact_value || typeof contact_value !== 'string' || contact_value.trim().length < 8) {
            return res.json({ ok: false, message: 'Invalid contact number.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        // find the token document
        const tokenDocs = await databases.listDocuments(FORMS_DB, PRIZE_COLLECTION, [
            Query.equal('token', [token]),
            Query.limit(1)
        ]);

        if (tokenDocs.total === 0) {
            return res.json({ ok: false, message: 'Invalid or expired token.' }, 403);
        }

        const tokenDoc = tokenDocs.documents[0];

        // verify the token belongs to this user
        if (tokenDoc.user_id !== userId) {
            return res.json({ ok: false, message: 'This token does not belong to you.' }, 403);
        }

        // check if already submitted
        if (tokenDoc.submitted) {
            return res.json({ ok: false, message: 'You have already submitted your prize claim.' }, 400);
        }

        // verify phase 3 completion
        const progressDocs = await databases.listDocuments(DB, PROGRESS, [
            Query.equal('entity_id', [tokenDoc.entity_id]),
            Query.limit(1)
        ]);

        if (progressDocs.total === 0 || progressDocs.documents[0].phase_3_status !== 'completed') {
            return res.json({ ok: false, message: 'Phase 3 not completed.' }, 403);
        }

        // save the claim
        await databases.updateDocument(FORMS_DB, PRIZE_COLLECTION, tokenDoc.$id, {
            submitted: true,
            domain_name: domain_name.toLowerCase().trim(),
            domain_tld,
            personal_email: personal_email.trim().toLowerCase(),
            contact_type,
            contact_value: contact_value.trim(),
            submitted_at: Date.now()
        });

        log(`prize claim submitted by ${userId}: ${domain_name}.${domain_tld}`);
        return res.json({ ok: true, message: 'Prize claim submitted successfully!' });

    } catch (err) {
        error(`3-submit-prize-claim error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
