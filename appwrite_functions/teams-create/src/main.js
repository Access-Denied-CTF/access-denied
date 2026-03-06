// creates a new team with an invite token and adds the creator as owner
import { Client, Teams, Users } from 'node-appwrite';
import crypto from 'crypto';

// strips non-alphanumeric chars except spaces, hyphens, underscores
function sanitize(str) {
    return str.replace(/[^a-zA-Z0-9\s-_]/g, '').trim();
}

// random hex token for invite links
function generateToken() {
    return crypto.randomBytes(8).toString('hex');
}

// main handler - validates input, checks existing membership, creates team
export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

        let teamName = sanitize(body.name || 'Anonymous Hackers');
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

        try {
            const userMemberships = await users.listMemberships(userId);
            if (userMemberships.total > 0) {
                return res.json({ ok: false, message: 'You are already in a team. Leave it first to create a new one.' }, 403);
            }
        } catch (e) {
            log(`Could not check user memberships: ${e.message}`);
        }

        const inviteToken = generateToken();

        const team = await teams.create('unique()', teamName);

        await teams.updatePrefs(team.$id, {
            inviteToken: inviteToken
        });

        await teams.createMembership(team.$id, ['owner'], undefined, userId);

        log(`Team ${team.$id} created by ${userId}`);

        return res.json({
            ok: true,
            message: 'Team created successfully!',
            teamId: team.$id,
            inviteToken: inviteToken,
            name: teamName
        });

    } catch (err) {
        error(`teams-create error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
