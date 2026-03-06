// shared utilities for phase-2 correctora pages
import { account } from './correctora-appwrite.js';

// escapes html entities for safe insertion into innerHTML
export function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// generates a dicebear lorelei avatar url seeded by name
export function getEmployeeAvatar(seed, size = 40) {
    return `https://api.dicebear.com/7.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=${size}`;
}

// checks auth and redirects to login if not logged in
export async function requireAuth() {
    try {
        return await account.get();
    } catch {
        window.location.href = '../../login.html';
        return null;
    }
}
