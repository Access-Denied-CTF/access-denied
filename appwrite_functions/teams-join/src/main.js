import { Client, Teams, Users } from 'node-appwrite';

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

        // Check if user is already in ANY team
        try {
            const userMemberships = await users.listMemberships(userId);
            if (userMemberships.total > 0) {
                // User is in at least one team
                const existingMem = userMemberships.memberships.find(m => m.teamId === teamId);
                // If they are in THIS team, just say success
                if (existingMem) {
                    return res.json({ ok: true, message: 'You are already in this team!', teamId });
                }
                // If they are in a DIFFERENT team
                return res.json({ ok: false, message: 'You are already in another team. Leave it first.' }, 403);
            }
        } catch (e) {
            // gracefully fallback if method fails or API key lacks scopes, frontend covers it mainly
            log(`Could not check user memberships: ${e.message}`);
        }

        // Fetch team prefs to validate token
        let teamPrefs;
        try {
            teamPrefs = await teams.getPrefs(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Team not found or invalid.' }, 404);
        }

        if (teamPrefs.inviteToken !== inviteToken) {
            return res.json({ ok: false, message: 'Invite link has expired or is invalid.' }, 403);
        }

        // Fetch current members to enforce limit
        let currentMembers;
        try {
            currentMembers = await teams.listMemberships(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Could not fetch team members.' }, 500);
        }

        if (currentMembers.total >= 3) {
            // Check if they are already in the team before rejecting totally
            const alreadyIn = currentMembers.memberships.find(m => m.userId === userId);
            if (alreadyIn) {
                return res.json({ ok: true, message: 'You are already in this team!', teamId, phase: teamPrefs.phase || 0 });
            }
            return res.json({ ok: false, message: 'This team is already full (max 3 members).' }, 403);
        }

        // Add user to team (Appwrite won't add them twice if they're already in it)
        try {
            await teams.createMembership(teamId, [], undefined, userId);
        } catch (e) {
            // If they are already in the team, Appwrite usually throws a 409 conflict.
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
