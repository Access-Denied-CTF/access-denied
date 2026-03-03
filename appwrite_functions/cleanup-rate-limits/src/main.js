// cleanup-rate-limits - cron job function to clean up old rate limit records
// this runs automatically to keep the database small and fast!
import { initDatabase, deleteOldRateLimits } from './database.js';

export default async ({ req, res, log, error }) => {
    try {
        log('Starting cleanup-rate-limits cron job...');

        // setup db connection using existing environment variables
        const db = initDatabase();

        // we'll delete anything older than 24 hours
        // 24 hours = 24 * 60 * 60 * 1000 = 86400000 ms
        const maxAgeMs = 24 * 60 * 60 * 1000;
        const now = Date.now();
        const cutoffTime = now - maxAgeMs;

        // offload the heavy lifting to our database helper file
        const deletedCount = await deleteOldRateLimits(db, cutoffTime, log);

        log(`Cleanup finished successfully! Deleted ${deletedCount} old records.`);
        return res.json({ ok: true, deleted: deletedCount, message: 'Cleanup complete.' });

    } catch (err) {
        error(`cleanup-rate-limits error: ${err.message}`);
        return res.json({ ok: false, message: 'Cleanup failed. Check logs.' }, 500);
    }
};
