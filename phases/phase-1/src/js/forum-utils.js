// shared utilities for phase-1 forum pages
import { account } from './forum-appwrite.js';

export const PHASE_ONE_DB = 'PhaseOne';
export const COMMUNITY_COLLECTION = 'community-members';

// formats iso date string to readable "Month Day, Year"
export function formatDate(dateStr) {
    const date = new Date(dateStr);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

// wires up the mobile sidebar toggle and overlay
export function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    if (!mobileMenuBtn || !sidebar || !sidebarOverlay) return;

    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('show');
    });

    sidebarOverlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('show');
    });

    const channels = document.querySelectorAll('.channel-item');
    channels.forEach(channel => {
        channel.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
                sidebarOverlay.classList.remove('show');
            }
        });
    });
}

// checks auth and redirects to login if not logged in, returns user or null
export async function requireAuth() {
    try {
        return await account.get();
    } catch {
        window.location.href = '../../login.html';
        return null;
    }
}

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

// generates a dicebear adventurer avatar url seeded by name
export function getMemberAvatar(seed, size = 40) {
    return `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(seed)}&size=${size}`;
}
