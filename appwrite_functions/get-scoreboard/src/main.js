// get-scoreboard - returns top 10 competitors + the calling user's rank
// sorted by max_phase DESC then updated_at ASC (earlier finish = higher rank)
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
        const teams = new Teams(client);

        // grab calling user's id (might be null for unauthenticated visitors)
        const userId = req.headers['x-appwrite-user-id'] || null;

        // fetch ALL progress records sorted by phase desc, then time asc
        // this gives us the ranking: highest phase first, earliest finisher first
        const allProgress = await databases.listDocuments(DB_ID, PROGRESS_COLLECTION, [
            Query.orderDesc('max_phase'),
            Query.orderAsc('updated_at'),
            Query.limit(100) // cap at 100 to not overload
        ]);

        const entries = allProgress.documents;

        // enrich each entry with display info (name, avatar)
        const enriched = [];
        for (const doc of entries) {
            const info = await getEntityInfo(doc, users, teams, log);
            enriched.push({
                rank: 0, // set below
                entity_id: doc.entity_id,
                entity_type: doc.entity_type,
                name: info.name,
                avatars: info.avatars,
                max_phase: doc.max_phase,
                updated_at: doc.updated_at
            });
        }

        // assign ranks (1-indexed)
        enriched.forEach((entry, i) => { entry.rank = i + 1; });

        // top 10
        const top10 = enriched.slice(0, TOP_COUNT);

        // find the calling user's rank
        let myRank = null;
        if (userId) {
            // first check if user is in a team
            let myEntityId = userId;
            let myEntityType = 'user';
            try {
                const memberships = await users.listMemberships(userId);
                if (memberships.total > 0) {
                    myEntityId = memberships.memberships[0].teamId;
                    myEntityType = 'team';
                }
            } catch (e) {
                log(`Could not check memberships for user rank: ${e.message}`);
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
            // if not found, they havent completed any phase = N/A
        }

        return res.json({
            ok: true,
            top10: top10,
            myRank: myRank, // null means N/A (havent completed any phase)
            totalParticipants: entries.length
        });

    } catch (err) {
        error(`get-scoreboard error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error. ' + err.message }, 500);
    }
};

// fetches display name and avatars for a user or team entity
async function getEntityInfo(doc, users, teams, log) {
    try {
        if (doc.entity_type === 'team') {
            // get team name + ALL member avatars for the stacked display
            const team = await teams.get(doc.entity_id);
            const memberships = await teams.listMemberships(doc.entity_id);

            const avatars = [];
            for (const m of memberships.memberships) {
                try {
                    const memberUser = await users.get(m.userId);
                    avatars.push(memberUser.prefs?.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${m.userId}`);
                } catch (e) {
                    avatars.push(`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${m.userId}`);
                }
            }

            return {
                name: team.name,
                avatars: avatars.length > 0 ? avatars : [`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`]
            };
        } else {
            // individual user - single avatar in array
            const user = await users.get(doc.entity_id);
            return {
                name: user.prefs?.handle || user.name || 'Unknown Hacker',
                avatars: [user.prefs?.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`]
            };
        }
    } catch (e) {
        log(`Could not fetch entity info for ${doc.entity_type} ${doc.entity_id}: ${e.message}`);
        return {
            name: doc.entity_type === 'team' ? 'Unknown Team' : 'Unknown Hacker',
            avatars: [`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`]
        };
    }
}
