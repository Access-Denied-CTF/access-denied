// teams-create - creates a new team and adds the creator
// sanitizes input and sets up invite token in prefs
import { Client, Teams, Users } from 'node-appwrite';

// strips html tags so nobody injects scripts via team names
function sanitize(str) {
    return str.replace(/<[^>]*>/g, '').trim();
}

function generateToken() {
    return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
}

export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

        // sanitize the team name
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

        // make sure user isnt already in a team
        try {
            const userMemberships = await users.listMemberships(userId);
            if (userMemberships.total > 0) {
                return res.json({ ok: false, message: 'You are already in a team. Leave it first to create a new one.' }, 403);
            }
        } catch (e) {
            log(`Could not check user memberships: ${e.message}`);
        }

        // generate invite token
        const inviteToken = generateToken();

        // create the team (appwrite generates the ID)
        const team = await teams.create('unique()', teamName);

        // store only the invite token in prefs now (phase moved to progress collection)
        await teams.updatePrefs(team.$id, {
            inviteToken: inviteToken
        });

        // add the creator to the team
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
