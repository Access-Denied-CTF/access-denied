// shared utilities for phase-3 store pages
import { account } from './store-appwrite.js';

export const PHASE_THREE_DB = 'PhaseThree';
export const PRODUCTS_COLLECTION = 'products';
export const WALLETS_COLLECTION = 'wallets';
export const ORDERS_COLLECTION = 'orders';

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

// checks auth and redirects to login if not logged in
export async function requireAuth() {
    try {
        return await account.get();
    } catch {
        window.location.href = '../../login.html';
        return null;
    }
}

// converts wikimedia thumb urls to original file urls to avoid 429 rate limits
function normalizeWikiUrl(url) {
    if (!url || !url.includes('/thumb/')) return url;
    return url.replace(/\/thumb\/([^/]+\/[^/]+\/[^/]+)\/\d+px-[^/]+$/, '/$1');
}

// returns the product image url, preferring server-provided url
export function getProductImage(product) {
    if (product && product.image_url) return normalizeWikiUrl(product.image_url);
    return `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(product?.name || 'fish')}&size=80`;
}

// generates a dicebear bottts avatar url seeded by name (fallback for orders)
export function getProductAvatar(seed, size = 80) {
    return `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(seed)}&size=${size}`;
}

// formats amount with egp currency suffix
export function formatCurrency(amount) {
    return `${amount} EGP`;
}
