// db helpers for rate limit cleanup
import { Client, Databases, Query } from 'node-appwrite';

const DB_ID = 'auth';
const RATE_COLLECTION = 'rate_limits';

// sets up the appwrite client and returns a Databases instance
export function initDatabase() {
    const client = new Client()
        .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
        .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
        .setKey(process.env.APPWRITE_API_KEY);

    return new Databases(client);
}

// batch-deletes rate limit docs older than cutoff, 100 at a time
export async function deleteOldRateLimits(databases, cutoffTime, log) {
    let deletedCount = 0;

    while (true) {
        const docs = await databases.listDocuments(DB_ID, RATE_COLLECTION, [
            Query.lessThan('last_request_time', cutoffTime),
            Query.limit(100)
        ]);

        if (docs.documents.length === 0) {
            break;
        }

        await Promise.all(
            docs.documents.map(doc => {
                log(`Deleting old rate limit record from: ${new Date(doc.last_request_time).toISOString()}`);
                return databases.deleteDocument(DB_ID, RATE_COLLECTION, doc.$id);
            })
        );

        deletedCount += docs.documents.length;
    }

    return deletedCount;
}
