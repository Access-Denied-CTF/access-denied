// get-team-members - securely fetches real profile data for all team members
// prevents outsiders from snooping on other teams' data
import { Client, Teams, Users, Databases, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { teamId } = body;

        if (!teamId) {
            return res.json({ ok: false, message: 'Missing team ID.' }, 400);
        }

        // grab the real user id from appwrite's secure headers
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Log in first.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const teams = new Teams(client);
        const users = new Users(client);
        const databases = new Databases(client);

        // step 1: get all members and make sure the requesting user is actually in the team
        let memberships;
        try {
            memberships = await teams.listMemberships(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Team not found.' }, 404);
        }

        const isMember = memberships.memberships.some(m => m.userId === userId);
        if (!isMember) {
            // nice try buddy, you're not in this team
            return res.json({ ok: false, message: 'Access denied. You are not a member of this team.' }, 403);
        }

        // step 2: fetch full profile info for each member using the Users API
        const memberProfiles = [];
        for (const membership of memberships.memberships) {
            try {
                const user = await users.get(membership.userId);
                const prefs = user.prefs || {};

                memberProfiles.push({
                    userId: membership.userId,
                    name: prefs.handle || user.name || 'Unknown Hacker',
                    email: user.email || 'Hidden',
                    avatar: prefs.avatar || null,
                    isOwner: membership.roles.includes('owner')
                });
            } catch (e) {
                // if we cant fetch a member's profile, still show them with limited info
                log(`Could not fetch user ${membership.userId}: ${e.message}`);
                memberProfiles.push({
                    userId: membership.userId,
                    name: membership.userName || 'Unknown Hacker',
                    email: 'Hidden',
                    avatar: null,
                    isOwner: membership.roles.includes('owner')
                });
            }
        }

        // step 3: fetch progress data for this team from the progress collection
        let progress = { max_phase: 0, started: false };
        try {
            const docs = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
                Query.equal('entity_id', [teamId]),
                Query.equal('entity_type', ['team'])
            ]);
            if (docs.total > 0) {
                progress = {
                    max_phase: docs.documents[0].max_phase,
                    started: true
                };
            }
        } catch (e) {
            // collection might not exist yet or no docs, thats fine
            log(`Could not fetch progress for team ${teamId}: ${e.message}`);
        }

        log(`Returned ${memberProfiles.length} members for team ${teamId} (requested by ${userId})`);

        return res.json({
            ok: true,
            members: memberProfiles,
            progress: progress
        });

    } catch (err) {
        error(`get-team-members error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
