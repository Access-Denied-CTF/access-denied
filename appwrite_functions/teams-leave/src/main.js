import { Client, Teams, Databases, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { teamId } = body;

        if (!teamId) {
            return res.json({ ok: false, message: 'Missing team ID.' }, 400);
        }

        const userId = req.headers['x-appwrite-user-id'];

        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Log in first.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const teams = new Teams(client);
        const databases = new Databases(client);

        // Security check: Make sure user is actually in this team before we allow them to drop it
        let members;
        try {
            members = await teams.listMemberships(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Team not found.' }, 404);
        }

        const membership = members.memberships.find(m => m.userId === userId);
        if (!membership) {
            return res.json({ ok: false, message: 'You are not in this team.' }, 403);
        }

        // Remove user from team
        await teams.deleteMembership(teamId, membership.$id);
        log(`User ${userId} left team ${teamId}`);

        // If team is now empty, delete the team + its progress row
        if (members.total <= 1) { // total before deletion
            log(`Team ${teamId} is now empty. Deleting team and progress...`);
            await teams.delete(teamId);

            // clean up the progress row so it doesnt haunt the scoreboard
            try {
                const progressDocs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
                    Query.equal('entity_id', [teamId]),
                    Query.equal('entity_type', ['team'])
                ]);
                for (const doc of progressDocs.documents) {
                    await databases.deleteDocument(DB_ID, PROGRESS_COLLECTION, doc.$id);
                    log(`Deleted progress row ${doc.$id} for dissolved team ${teamId}`);
                }
            } catch (e) {
                log(`Could not clean up progress for team ${teamId}: ${e.message}`);
            }
        }

        return res.json({
            ok: true,
            message: 'Successfully left the team.'
        });

    } catch (err) {
        error(`teams-leave error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
