// checks order history to verify phase 3 completion criteria
import { Client, Databases, Users, Functions, Query } from 'node-appwrite';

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

// main handler - aggregates orders and checks completion thresholds
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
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
        const fns = new Functions(client);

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
            if (progressDoc.phase_3_status === 'completed') {
                return res.json({ ok: true, correct: true, message: 'Phase already completed.' });
            }
            return res.json({ ok: false, message: 'Phase 3 not started yet.' });
        }

        const orderDocs = await databases.listDocuments(PHASE_DB, 'orders', [
            Query.equal('entity_id', [entityId]),
            Query.limit(500)
        ]);

        const fishTotals = {};
        let totalKg = 0;

        for (const order of orderDocs.documents) {
            const fid = order.fish_id;
            if (!fishTotals[fid]) {
                fishTotals[fid] = 0;
            }
            fishTotals[fid] += order.quantity;
            totalKg += order.quantity;
        }

        const distinctTypes = Object.keys(fishTotals).filter(fid => fishTotals[fid] >= 1).length;

        if (distinctTypes >= 8 && totalKg >= 8) {
            await databases.updateDocument(DB, PROGRESS, progressDoc.$id, {
                phase_3_status: 'completed',
                max_phase: Math.max(progressDoc.max_phase || 0, 3),
                updated_at: Date.now()
            });

            log(`Phase 3 completed by ${entityType} ${entityId}: ${distinctTypes} types, ${totalKg} kg`);

            // trigger prize email asynchronously
            try {
                await fns.createExecution(
                    '3-send-prize-email',
                    JSON.stringify({ entity_id: entityId, entity_type: entityType }),
                    true
                );
                log(`prize email triggered for ${entityType} ${entityId}`);
            } catch (e) {
                log(`failed to trigger prize email: ${e.message}`);
            }

            return res.json({
                ok: true,
                correct: true,
                message: 'Challenge completed! You purchased 8 types of fish.'
            });
        }

        return res.json({
            ok: true,
            correct: false,
            message: `You have ${distinctTypes} fish types and ${totalKg} kg total. Need 8 types and 8 kg.`,
            types: distinctTypes,
            totalKg
        });

    } catch (err) {
        error(`3-verify-flag error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
