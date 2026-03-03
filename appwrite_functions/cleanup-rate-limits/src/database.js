// database helper for the cleanup job
// splitting functions across files for high readability and easy updates!
import { Client, Databases, Query } from 'node-appwrite';

const DB_ID = 'auth';
const RATE_COLLECTION = 'rate_limits';

// initialize appwrite database client securely
export function initDatabase() {
    const client = new Client()
        .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
        .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
        .setKey(process.env.APPWRITE_API_KEY);

    return new Databases(client);
}

// fetches and deletes old records in batches
export async function deleteOldRateLimits(databases, cutoffTime, log) {
    let deletedCount = 0;

    // we use a while loop in case there are thousands of records
    // fetching 100 at a time keeps execution memory low and safe
    while (true) {
        // find records where last_request_time is less than cutoffTime
        const docs = await databases.listDocuments(DB_ID, RATE_COLLECTION, [
            Query.lessThan('last_request_time', cutoffTime),
            Query.limit(100) // process in batches
        ]);

        if (docs.documents.length === 0) {
            break; // nothing left to delete, break the loop
        }

        // execute everything in parallel so it doesn't take forever!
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
