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
                avatar: info.avatar,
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
                    avatar: myEntry.avatar,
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

// fetches display name and avatar for a user or team entity
async function getEntityInfo(doc, users, teams, log) {
    try {
        if (doc.entity_type === 'team') {
            // get team name, then get owner's avatar
            const team = await teams.get(doc.entity_id);
            const memberships = await teams.listMemberships(doc.entity_id);
            const owner = memberships.memberships.find(m => m.roles.includes('owner'));

            let avatar = null;
            if (owner) {
                try {
                    const ownerUser = await users.get(owner.userId);
                    avatar = ownerUser.prefs?.avatar || null;
                } catch (e) { /* couldnt get owner avatar, oh well */ }
            }

            return {
                name: team.name,
                avatar: avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`
            };
        } else {
            // individual user
            const user = await users.get(doc.entity_id);
            return {
                name: user.prefs?.handle || user.name || 'Unknown Hacker',
                avatar: user.prefs?.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`
            };
        }
    } catch (e) {
        log(`Could not fetch entity info for ${doc.entity_type} ${doc.entity_id}: ${e.message}`);
        return {
            name: doc.entity_type === 'team' ? 'Unknown Team' : 'Unknown Hacker',
            avatar: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${doc.entity_id}`
        };
    }
}
