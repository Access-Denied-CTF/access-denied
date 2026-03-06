// adds a user to a team after validating the invite token
import { Client, Teams, Users } from 'node-appwrite';

// main handler - checks existing membership, validates token, enforces 3-member cap
export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { teamId, inviteToken } = body;

        if (!teamId || !inviteToken) {
            return res.json({ ok: false, message: 'Invalid invite link.' }, 400);
        }

        const userId = req.headers['x-appwrite-user-id'];

        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Log in first to join.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const teams = new Teams(client);
        const users = new Users(client);

        try {
            const userMemberships = await users.listMemberships(userId);
            if (userMemberships.total > 0) {
                const existingMem = userMemberships.memberships.find(m => m.teamId === teamId);
                if (existingMem) {
                    return res.json({ ok: true, message: 'You are already in this team!', teamId });
                }
                return res.json({ ok: false, message: 'You are already in another team. Leave it first.' }, 403);
            }
        } catch (e) {
            log(`Could not check user memberships: ${e.message}`);
        }

        let teamPrefs;
        try {
            teamPrefs = await teams.getPrefs(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Team not found or invalid.' }, 404);
        }

        if (teamPrefs.inviteToken !== inviteToken) {
            return res.json({ ok: false, message: 'Invite link has expired or is invalid.' }, 403);
        }

        let currentMembers;
        try {
            currentMembers = await teams.listMemberships(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Could not fetch team members.' }, 500);
        }

        if (currentMembers.total >= 3) {
            const alreadyIn = currentMembers.memberships.find(m => m.userId === userId);
            if (alreadyIn) {
                return res.json({ ok: true, message: 'You are already in this team!', teamId, phase: teamPrefs.phase || 0 });
            }
            return res.json({ ok: false, message: 'This team is already full (max 3 members).' }, 403);
        }

        try {
            await teams.createMembership(teamId, [], undefined, userId);
        } catch (e) {
            if (e.code === 409) {
                return res.json({ ok: true, message: 'You are already in this team!', teamId, phase: teamPrefs.phase || 0 });
            }
            throw e;
        }

        log(`User ${userId} joined team ${teamId}`);

        return res.json({
            ok: true,
            message: 'Successfully joined the team!',
            teamId: teamId,
            phase: teamPrefs.phase || 0
        });

    } catch (err) {
        error(`teams-join error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
