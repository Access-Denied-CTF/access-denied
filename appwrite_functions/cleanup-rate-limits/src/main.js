// cron job that deletes expired rate limit records
import { initDatabase, deleteOldRateLimits } from './database.js';

// main handler - purges anything older than 24h
export default async ({ req, res, log, error }) => {
    try {
        log('Starting cleanup-rate-limits cron job...');

        const db = initDatabase();

        const maxAgeMs = 24 * 60 * 60 * 1000;
        const now = Date.now();
        const cutoffTime = now - maxAgeMs;

        const deletedCount = await deleteOldRateLimits(db, cutoffTime, log);

        log(`Cleanup finished successfully! Deleted ${deletedCount} old records.`);
        return res.json({ ok: true, deleted: deletedCount, message: 'Cleanup complete.' });

    } catch (err) {
        error(`cleanup-rate-limits error: ${err.message}`);
        return res.json({ ok: false, message: 'Cleanup failed. Check logs.' }, 500);
    }
};
