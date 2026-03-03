import { Client, Teams, Users } from 'node-appwrite';

function generateToken() {
    return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
}

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        // Team name must be provided (or generate a random cool name)
        let teamName = body.name || 'Anonymous Hackers';

        // Ensure name is clean
        teamName = teamName.trim();
        if (teamName.length < 1 || teamName.length > 32) {
            return res.json({ ok: false, message: 'Team name must be between 1 and 32 characters.' }, 400);
        }

        const userId = req.headers['x-appwrite-user-id'];

        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized. Log in first, hacker.' }, 401);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const teams = new Teams(client);
        const users = new Users(client);

        // Security check: Verify user isn't already in a team they own/are part of.
        try {
            const userMemberships = await users.listMemberships(userId);
            if (userMemberships.total > 0) {
                return res.json({ ok: false, message: 'You are already in a team. Leave it first to create a new one.' }, 403);
            }
        } catch (e) {
            log(`Could not check user memberships: ${e.message}`);
        }

        // Generate invite token
        const inviteToken = generateToken();

        // Let Appwrite generate the ID
        const team = await teams.create('unique()', teamName);

        // Update prefs with the token and phase
        await teams.updatePrefs(team.$id, {
            inviteToken: inviteToken,
            phase: 0
        });

        // Add the creating user to the team
        // We don't need their email for this, Appwrite can add by userId
        // wait, teams.createMembership requires email or phone. But we can't easily get it without Users API.
        // Let's just use the `teams.createMembership` using their userId as target?
        // Appwrite docs say: teams.createMembership(teamId, roles, email, userId, phone)
        // Note: one of email, userId, phone is required.
        await teams.createMembership(team.$id, ['owner'], undefined, userId);

        log(`Team ${team.$id} created by ${userId}`);

        return res.json({
            ok: true,
            message: 'Team created successfully!',
            teamId: team.$id,
            inviteToken: inviteToken,
            phase: 0,
            name: teamName
        });

    } catch (err) {
        error(`teams-create error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
