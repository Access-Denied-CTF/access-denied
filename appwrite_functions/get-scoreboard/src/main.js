// get-scoreboard - returns top 10 competitors + the calling user's rank
// sorted by max_phase DESC then updated_at ASC (earlier finish = higher rank)
// optimized: caches memberships, parallel user fetches, zero duplicate calls
import { Client, Databases, Users, Teams, Query } from 'node-appwrite';

const DB_ID = 'fair';
const PROGRESS_COLLECTION = 'progress';
const TOP_COUNT = 10;

export default async ({ req, res, log, error }) => {
    try {
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);
        const teamsApi = new Teams(client);

        const userId = req.headers['x-appwrite-user-id'] || null;

        // 1. single query to get all progress records
        const allProgress = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
            Query.orderDesc('max_phase'),
            Query.orderAsc('updated_at'),
            Query.limit(100)
        ]);

        const entries = allProgress.documents;
        const teamEntries = entries.filter(d => d.entity_type === 'team');
        const userEntries = entries.filter(d => d.entity_type === 'user');

        // 2. fetch ALL team memberships in parallel (one call per team, all at once)
        //    cache: teamId -> { team, memberships, memberProfiles }
        const teamCache = {};
        await Promise.all(teamEntries.map(async (doc) => {
            try {
                const [team, membershipsRes] = await Promise.all([
                    teamsApi.get(doc.entity_id),
                    teamsApi.listMemberships(doc.entity_id)
                ]);
                teamCache[doc.entity_id] = {
                    team,
                    memberships: membershipsRes.memberships,
                    memberUserIds: membershipsRes.memberships.map(m => m.userId)
                };
            } catch (e) {
                log(`Could not fetch team ${doc.entity_id}: ${e.message}`);
                teamCache[doc.entity_id] = { team: null, memberships: [], memberUserIds: [] };
            }
        }));

        // 3. build set of all users who are in a team (for filtering solo entries)
        const usersInTeams = new Set();
        for (const tc of Object.values(teamCache)) {
            tc.memberUserIds.forEach(uid => usersInTeams.add(uid));
        }

        // 4. collect all unique userIds we need to fetch (team members + solo users not in teams)
        const neededUserIds = new Set();
        for (const tc of Object.values(teamCache)) {
            tc.memberUserIds.forEach(uid => neededUserIds.add(uid));
        }
        for (const doc of userEntries) {
            if (!usersInTeams.has(doc.entity_id)) {
                neededUserIds.add(doc.entity_id);
            }
        }

        // 5. fetch ALL user profiles in one parallel batch
        const userProfileCache = {};
        await Promise.all([...neededUserIds].map(async (uid) => {
            try {
                const user = await users.get(uid);
                userProfileCache[uid] = {
                    name: user.prefs?.handle || user.name || 'Unknown Hacker',
                    avatar: user.prefs?.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${uid}`
                };
            } catch (e) {
                userProfileCache[uid] = {
                    name: 'Unknown Hacker',
                    avatar: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${uid}`
                };
            }
        }));

        // 6. build enriched list (everything is cached, zero extra API calls)
        const enriched = [];
        for (const doc of entries) {
            if (doc.entity_type === 'user' && usersInTeams.has(doc.entity_id)) {
                continue; // skip solo entries for users in teams
            }

            if (doc.entity_type === 'team') {
                const tc = teamCache[doc.entity_id];
                const avatars = tc.memberUserIds.map(uid => userProfileCache[uid]?.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${uid}`);

                enriched.push({
                    rank: 0,
                    entity_id: doc.entity_id,
                    entity_type: 'team',
                    name: tc.team?.name || 'Unknown Team',
                    avatars: avatars.length > 0 ? avatars : [`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`],
                    max_phase: doc.max_phase,
                    updated_at: doc.updated_at
                });
            } else {
                const profile = userProfileCache[doc.entity_id];
                enriched.push({
                    rank: 0,
                    entity_id: doc.entity_id,
                    entity_type: 'user',
                    name: profile?.name || 'Unknown Hacker',
                    avatars: [profile?.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`],
                    max_phase: doc.max_phase,
                    updated_at: doc.updated_at
                });
            }
        }

        // assign ranks
        enriched.forEach((entry, i) => { entry.rank = i + 1; });

        const top10 = enriched.slice(0, TOP_COUNT);

        // find calling user's rank
        let myRank = null;
        if (userId) {
            let myEntityId = userId;
            let myEntityType = 'user';

            // check from our cache if they're in a team (no extra API call!)
            if (usersInTeams.has(userId)) {
                for (const [teamId, tc] of Object.entries(teamCache)) {
                    if (tc.memberUserIds.includes(userId)) {
                        myEntityId = teamId;
                        myEntityType = 'team';
                        break;
                    }
                }
            }

            const myEntry = enriched.find(e =>
                e.entity_id === myEntityId && e.entity_type === myEntityType
            );

            if (myEntry) {
                myRank = {
                    rank: myEntry.rank,
                    name: myEntry.name,
                    avatars: myEntry.avatars,
                    max_phase: myEntry.max_phase,
                    updated_at: myEntry.updated_at,
                    entity_type: myEntry.entity_type
                };
            }
        }

        log(`Scoreboard: ${enriched.length} entries, ${Object.keys(teamCache).length} teams, ${Object.keys(userProfileCache).length} user profiles cached`);

        return res.json({
            ok: true,
            top10: top10,
            myRank: myRank,
            totalParticipants: enriched.length
        });

    } catch (err) {
        error(`get-scoreboard error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};
