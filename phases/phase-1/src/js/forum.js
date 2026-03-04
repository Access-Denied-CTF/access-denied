import { account, databases } from './forum-appwrite.js';
import { MESSAGES, ADMIN_USER } from './admin-messages.js';
import { initHintBar } from './hint-bar.js';
import { initTour } from './tour.js';
import { Query } from 'appwrite';

const PHASE_ONE_DB = 'PhaseOne';
const COMMUNITY_COLLECTION = 'community-members';

document.addEventListener('DOMContentLoaded', async () => {
    let user;
    try {
        user = await account.get();
    } catch {
        window.location.href = '../../login.html';
        return;
    }

    await loadUserProfile(user);
    renderMessages();
    await loadMemberCount();
    initHintBar();
    initTour();
});

async function loadUserProfile(user) {
    const sidebarUsername = document.getElementById('sidebarUsername');
    const sidebarAvatar = document.getElementById('sidebarAvatar');

    try {
        const { callFunction } = await import('../../../../src/js/appwrite.js');
        const phaseInfo = await callFunction('1-get-phase-info', { phase: 1 });

        if (phaseInfo.ok && phaseInfo.status === 'started') {
            const flagData = await callFunction('1-start-phase', { phase: 1 });
            if (flagData.ok && flagData.assignedUsername) {
                if (sidebarUsername) sidebarUsername.textContent = flagData.assignedUsername;
                if (sidebarAvatar) sidebarAvatar.textContent = flagData.assignedUsername.charAt(0).toUpperCase();
                return;
            }
        }
    } catch {
        // fall through to default
    }

    const prefs = user.prefs || {};
    const handle = prefs.handle || user.name || 'User';
    if (sidebarUsername) sidebarUsername.textContent = handle;
    if (sidebarAvatar) sidebarAvatar.textContent = handle.charAt(0).toUpperCase();
}

function renderMessages() {
    const container = document.getElementById('messagesContainer');
    const loader = document.getElementById('messagesLoader');
    if (loader) loader.remove();

    let lastDate = '';

    MESSAGES.forEach(msg => {
        const msgDate = formatDate(msg.timestamp);
        if (msgDate !== lastDate) {
            const divider = document.createElement('div');
            divider.className = 'message-divider';
            divider.innerHTML = `<span>${msgDate}</span>`;
            container.appendChild(divider);
            lastDate = msgDate;
        }

        const group = document.createElement('div');
        group.className = 'message-group';

        let pinnedHtml = '';
        if (msg.pinned) {
            pinnedHtml = `<div class="message-pin-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
                Pinned
            </div>`;
        }

        const contentHtml = formatMessageContent(msg.content);

        group.innerHTML = `
            <div class="message-wrapper">
                <div class="message-avatar admin-avatar">${ADMIN_USER.avatar}</div>
                <div class="message-body">
                    ${pinnedHtml}
                    <div class="message-header">
                        <span class="message-author admin-name">${ADMIN_USER.username}</span>
                        <span class="message-badge">Admin</span>
                        <span class="message-timestamp">${formatTimestamp(msg.timestamp)}</span>
                    </div>
                    <div class="message-text">${contentHtml}</div>
                </div>
            </div>
        `;

        container.appendChild(group);
    });
}

async function loadMemberCount() {
    const countEl = document.getElementById('memberCount');

    try {
        const result = await databases.listDocuments(PHASE_ONE_DB, COMMUNITY_COLLECTION, [
            Query.limit(1)
        ]);
        if (countEl) countEl.textContent = `${result.total} members`;
    } catch {
        if (countEl) countEl.textContent = 'Unable to load';
    }
}

function formatMessageContent(content) {
    return content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/\n/g, '<br>');
}

function formatDate(isoString) {
    const date = new Date(isoString);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function formatTimestamp(isoString) {
    const date = new Date(isoString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${month}/${day}/${year} ${hours}:${minutes} ${ampm}`;
}
