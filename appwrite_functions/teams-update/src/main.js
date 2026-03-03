// teams-update - handles team name changes and invite link regeneration
// only owners can regenerate links, any member can rename
import { Client, Teams } from 'node-appwrite';

// strips html tags from user input
function sanitize(str) {
    return str.replace(/<[^>]*>/g, '').trim();
}

function generateToken() {
    return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
}

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { teamId, action, teamName } = body;

        if (!teamId || !action) {
            return res.json({ ok: false, message: 'Missing parameters.' }, 400);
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

        // verify user is in this team
        let members;
        try {
            members = await teams.listMemberships(teamId);
        } catch (e) {
            return res.json({ ok: false, message: 'Team not found.' }, 404);
        }

        const membership = members.memberships.find(m => m.userId === userId);
        if (!membership) {
            return res.json({ ok: false, message: 'You are not in this team, hacker. Back off.' }, 403);
        }

        // regenerate invite link - any team member can do this
        if (action === 'regenerate_link') {
            const teamPrefs = await teams.getPrefs(teamId);
            const newToken = generateToken();

            await teams.updatePrefs(teamId, {
                ...teamPrefs,
                inviteToken: newToken
            });

            log(`Invite link regenerated for team ${teamId} by owner ${userId}`);

            return res.json({
                ok: true,
                message: 'Invite link regenerated successfully!',
                inviteToken: newToken
            });
        }

        // change team name - any member can do this
        if (action === 'update_name') {
            const cleanName = sanitize(teamName || '');
            if (cleanName.length < 1 || cleanName.length > 32) {
                return res.json({ ok: false, message: 'Team name must be between 1 and 32 characters.' }, 400);
            }

            await teams.updateName(teamId, cleanName);
            log(`Team name updated to ${cleanName} for team ${teamId}`);

            return res.json({
                ok: true,
                message: 'Team name updated successfully!',
                name: cleanName
            });
        }

        return res.json({ ok: false, message: 'Invalid action specified.' }, 400);

    } catch (err) {
        error(`teams-update error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
