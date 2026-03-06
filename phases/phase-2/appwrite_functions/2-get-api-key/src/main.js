// intentional vulnerability: no role check - any authenticated user can fetch the api key
import { Client, Databases, Users, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const PHASE_TWO_DB = 'PhaseTwo';
const API_KEYS_COLLECTION = 'api-keys';

// returns the stored api key without verifying caller's role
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

        // verify the phase is active for this entity
        const progressDocs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        if (progressDocs.total === 0 || progressDocs.documents[0].phase_2_status !== 'started') {
            return res.json({ ok: false, message: 'Phase not active.' });
        }

        const docs = await databases.listDocuments(PHASE_TWO_DB, API_KEYS_COLLECTION, [
            Query.equal('entity_id', [entityId]),
            Query.equal('entity_type', [entityType])
        ]);

        if (docs.total === 0) {
            return res.json({ ok: false, message: 'No API key found. Start the phase first.' });
        }

        return res.json({ ok: true, apiKey: docs.documents[0].api_key });

    } catch (err) {
        error(`2-get-api-key error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
