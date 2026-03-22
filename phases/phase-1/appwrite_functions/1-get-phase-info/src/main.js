// returns phase info and access status for a user or team
import { Client, Databases, Users, Teams, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const PHASE_ONE_DB = 'PhaseOne';
const FLAGS_COLLECTION = 'flags';
const PUBLISHED_PHASES = new Set([1, 2]);

// main handler - checks auth, resolves entity, returns phase status + flag data if applicable
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const phase = parseInt(body.phase);
        if (!phase || phase < 1 || phase > 4) {
            return res.json({ ok: false, message: 'Invalid phase.' }, 400);
        }

        if (!PUBLISHED_PHASES.has(phase)) {
            return res.json({
                ok: false,
                message: `Phase ${phase} is scheduled for March 28, 2026 and is not published on the site yet.`
            });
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

        let progress = null;
        try {
            const docs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
                Query.equal('entity_id', [entityId]),
                Query.equal('entity_type', [entityType])
            ]);
            if (docs.total > 0) {
                progress = docs.documents[0];
            }
        } catch (e) {
            log(`Could not fetch progress: ${e.message}`);
        }

        const phaseStatusField = `phase_${phase}_status`;
        const phaseStatus = progress ? (progress[phaseStatusField] || 'locked') : 'locked';

        const canAccess = checkPhaseAccess(phase, phaseStatus, progress);
        if (!canAccess) {
            return res.json({ ok: false, message: 'You cannot access this phase yet.' });
        }

        const result = {
            ok: true,
            status: phaseStatus === 'locked' ? 'ready' : phaseStatus,
            entityId,
            entityType
        };

        if (phaseStatus === 'started' && phase === 1) {
            try {
                const flagDocs = await databases.listDocuments(PHASE_ONE_DB, FLAGS_COLLECTION, [
                    Query.equal('entity_id', [entityId]),
                    Query.equal('entity_type', [entityType])
                ]);
                if (flagDocs.total > 0) {
                    result.targetUsername = flagDocs.documents[0].target_username;
                    result.assignedUsername = flagDocs.documents[0].assigned_username;
                }
            } catch (e) {
                log(`Could not fetch flag data: ${e.message}`);
            }
        }

        return res.json(result);

    } catch (err) {
        error(`1-get-phase-info error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};

// gate logic - phase 1 always open, others need previous phase completed
function checkPhaseAccess(phase, phaseStatus, progress) {
    if (phaseStatus === 'started' || phaseStatus === 'completed') {
        return true;
    }
    if (phase === 1) {
        return true;
    }
    if (phase > 1 && progress) {
        const prevPhaseStatus = progress[`phase_${phase - 1}_status`] || 'locked';
        return prevPhaseStatus === 'completed';
    }
    return false;
}
