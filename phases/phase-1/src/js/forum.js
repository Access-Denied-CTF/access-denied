import { account, databases } from './forum-appwrite.js';
import { MESSAGES, ADMINS } from './admin-messages.js';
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
    initTour();
    setupChannels();
});

function setupChannels() {
    const channels = document.querySelectorAll('.channel-item');
    const messagesContainer = document.getElementById('messagesContainer');
    const channelTitle = document.querySelector('.channel-title');
    const channelTopic = document.querySelector('.channel-topic');
    const messageInput = document.querySelector('.message-input');

    channels.forEach(channel => {
        channel.addEventListener('click', (e) => {
            e.preventDefault();
            const channelName = channel.dataset.channel;
            if (!channelName) return;

            // Update active state
            channels.forEach(c => c.classList.remove('active'));
            channel.classList.add('active');

            // Update header
            if (channelTitle) channelTitle.textContent = channelName;

            if (channelName === 'announcements') {
                if (channelTopic) channelTopic.textContent = 'Admin-only channel. Important updates and community news.';
                if (messageInput) messageInput.placeholder = 'This channel is read-only';
                renderMessages();
            } else {
                if (channelTopic) channelTopic.textContent = 'General discussion for ' + channelName + '.';
                if (messageInput) messageInput.placeholder = 'You do not have permission to send messages here.';

                if (messagesContainer) {
                    messagesContainer.innerHTML = `
                        <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; color: var(--forum-text-muted); padding: 2rem;">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 1rem; opacity: 0.5;">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            </svg>
                            <h3 style="color: var(--forum-text); margin-bottom: 0.5rem;">Access Denied</h3>
                            <p>You do not have permission to view the message history of #${channelName}.</p>
                        </div>
                    `;
                }
            }
        });
    });
}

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
        const author = ADMINS[msg.author] || ADMINS['sys0'];

        group.innerHTML = `
            <div class="message-wrapper">
                <div class="message-avatar admin-avatar" style="background-color: ${author.color}">${author.avatar}</div>
                <div class="message-body">
                    ${pinnedHtml}
                    <div class="message-header">
                        <span class="message-author admin-name" style="color: ${author.color}">${author.username}</span>
                        <span class="message-badge" style="background-color: ${author.color}">${author.role}</span>
                        <span class="message-timestamp">${formatTimestamp(msg.timestamp)}</span>
                    </div>
                    <div class="message-text">${contentHtml}</div>
                </div>
            </div>
        `;

        container.appendChild(group);
    });

    // Discord style - scroll to bottom on load
    setTimeout(() => {
        container.scrollTop = container.scrollHeight;
    }, 10);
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
