// phase-1 forum - main page logic for the bytevault community simulation
import { databases } from './forum-appwrite.js';
import { MESSAGES, ADMINS } from './admin-messages.js';
import { initTour } from './tour.js';
import { Query } from 'appwrite';
import { mountTestingBanner } from '../../../../src/js/testing-banner.js';
import {
    PHASE_ONE_DB, COMMUNITY_COLLECTION,
    formatDate, setupMobileMenu, requireAuth,
    escapeHtml, getMemberAvatar
} from './forum-utils.js';

document.addEventListener('DOMContentLoaded', async () => {
    setupMobileMenu();
    mountTestingBanner({
        afterSelector: '.forum-layout',
        title: 'phase 1 qa',
        text: 'forum navigation, responsive layout, and masked profile rendering are active. challenge-specific data stays hidden on this branch.'
    });

    const user = await requireAuth();
    if (!user) return;

    await loadUserProfile(user);
    renderMessages();
    setupChannels();
    setupOnlineMembers();

    const totalMembers = await loadMemberCount();
    await loadOfflineMembers(totalMembers);
    initTour();
});

// sets up channel switching and locked channel states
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

            channels.forEach(c => c.classList.remove('active'));
            channel.classList.add('active');

            if (channelTitle) channelTitle.textContent = channelName;

            if (channelName === 'announcements') {
                if (channelTopic) channelTopic.textContent = 'Admin-only channel. Important updates and community news.';
                if (messageInput) messageInput.placeholder = 'This channel is read-only';
                renderMessages();
            } else if (channelName === 'general') {
                if (channelTopic) channelTopic.textContent = 'Open discussion for the community.';
                if (messageInput) messageInput.placeholder = 'Forum is temporarily closed for new messages.';
                renderGeneralMessages();
            } else {
                if (channelTopic) channelTopic.textContent = 'Restricted access.';
                if (messageInput) messageInput.placeholder = 'You do not have permission to send messages here.';

                if (messagesContainer) {
                    messagesContainer.innerHTML = `
                        <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; color: var(--forum-text-muted); padding: 2rem;">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 1rem; opacity: 0.5;">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            </svg>
                            <h3 style="color: var(--forum-text); margin-bottom: 0.5rem;">Access Denied</h3>
                            <p>You do not have permission to view the message history of #${escapeHtml(channelName)}.</p>
                        </div>
                    `;
                }
            }
        });
    });
}

const GENERAL_MESSAGES = [
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'yo has anyone tried the new Bun runtime? been hearing good things' },
    { user: 'Tracer', avatar: 'T', color: '#c77dff', text: 'yeah it is surprisingly fast for running tests, switched last week and no regrets' },
    { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'i still dont trust it for production tbh. node has been solid for years' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'speaking of production, anyone have a good Dockerfile template for node apps? mine keeps being 800MB lol' },
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'use alpine base image, mine is like 120MB\nFROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nCMD ["node", "index.js"]' },
    { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'dont forget to add a .dockerignore or you will copy node_modules into the image and it will be massive again' },
    { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'add multi-stage builds too if you want to get really lean' },
    { user: 'Tracer', avatar: 'T', color: '#c77dff', text: 'off topic but did anyone see the new VS Code update? the sticky scroll feature is actually game changing' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'i use neovim and will not apologize for it' },
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'here we go again...' },
    { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'vim gang rise up' },
    { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'i just want my code to compile i dont care what editor it was written in \ud83d\ude02' },
    { user: 'Tracer', avatar: 'T', color: '#c77dff', text: 'fair point. anyway, anyone working on anything cool this weekend?' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'building a CLI tool to automate my homelab backups. nothing fancy but it saves me 20 minutes a day' },
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'nice, what stack?' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'Go, naturally. compiled binaries, no dependencies, perfect for server tools' },
];

// renders the #general channel messages with community member avatars
function renderGeneralMessages() {
    const container = document.getElementById('messagesContainer');
    container.innerHTML = '';

    const divider = document.createElement('div');
    divider.className = 'message-divider';
    divider.innerHTML = '<span>February 28, 2020</span>';
    container.appendChild(divider);

    GENERAL_MESSAGES.forEach(msg => {
        const group = document.createElement('div');
        group.className = 'message-group';
        group.innerHTML = `
            <div class="message-wrapper">
                <div class="message-avatar" style="background-color: ${msg.color}; overflow: hidden;">
                    <img src="${getMemberAvatar(msg.user)}" alt="" style="width:100%;height:100%;border-radius:50%;">
                </div>
                <div class="message-body">
                    <div class="message-header">
                        <span class="message-author" style="color: ${msg.color}">${escapeHtml(msg.user)}</span>
                        <span class="message-badge" style="background-color: ${msg.color}">Member</span>
                    </div>
                    <div class="message-text">${formatMessageContent(msg.text)}</div>
                </div>
            </div>
        `;
        container.appendChild(group);
    });

    const notice = document.createElement('div');
    notice.className = 'message-divider';
    notice.innerHTML = '<span>Forum temporarily closed by admin</span>';
    container.appendChild(notice);

    setTimeout(() => { container.scrollTop = container.scrollHeight; }, 10);
}

// loads assigned forum identity from phase info (read-only, no side effects)
async function loadUserProfile(user) {
    const sidebarUsername = document.getElementById('sidebarUsername');
    const sidebarAvatar = document.getElementById('sidebarAvatar');

    try {
        const { callFunction } = await import('../../../../src/js/appwrite.js');
        const phaseInfo = await callFunction('1-get-phase-info', { phase: 1 });

        if (phaseInfo.ok && phaseInfo.status === 'started' && phaseInfo.assignedUsername) {
            if (sidebarUsername) sidebarUsername.textContent = phaseInfo.assignedUsername;
            if (sidebarAvatar) {
                sidebarAvatar.innerHTML = `<img src="${getMemberAvatar(phaseInfo.assignedUsername, 32)}" alt="" style="width:100%;height:100%;border-radius:50%;">`;
            }
            return;
        }
    } catch { }

    const prefs = user.prefs || {};
    const handle = prefs.handle || user.name || 'User';
    if (sidebarUsername) sidebarUsername.textContent = handle;
    if (sidebarAvatar) {
        sidebarAvatar.innerHTML = `<img src="${getMemberAvatar(handle, 32)}" alt="" style="width:100%;height:100%;border-radius:50%;">`;
    }
}

// renders admin announcement messages in #announcements
function renderMessages() {
    const container = document.getElementById('messagesContainer');
    if (!container) return;

    const loader = document.getElementById('messagesLoader');
    if (loader) loader.remove();

    let lastDate = '';

    MESSAGES.forEach(msg => {
        const msgDate = formatDate(msg.timestamp);
        if (msgDate !== lastDate) {
            const divider = document.createElement('div');
            divider.className = 'message-divider';
            divider.innerHTML = `<span>${escapeHtml(msgDate)}</span>`;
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
                <div class="message-avatar admin-avatar" style="background-color: ${author.color}">${escapeHtml(author.avatar)}</div>
                <div class="message-body">
                    ${pinnedHtml}
                    <div class="message-header">
                        <span class="message-author admin-name" style="color: ${author.color}">${escapeHtml(author.username)}</span>
                        <span class="message-badge" style="background-color: ${author.color}">${escapeHtml(author.role)}</span>
                        <span class="message-timestamp">${formatTimestamp(msg.timestamp)}</span>
                    </div>
                    <div class="message-text">${contentHtml}</div>
                </div>
            </div>
        `;

        container.appendChild(group);
    });

    setTimeout(() => {
        container.scrollTop = container.scrollHeight;
    }, 10);
}

// fetches total member count from the database
async function loadMemberCount() {
    const countEl = document.getElementById('memberCount');
    let total = 0;
    try {
        const result = await databases.listDocuments(PHASE_ONE_DB, COMMUNITY_COLLECTION, [
            Query.limit(1)
        ]);
        total = result.total;
        if (countEl) countEl.textContent = `${total} members`;
    } catch {
        if (countEl) countEl.textContent = 'Unable to load';
    }
    return total || 200;
}

// loads 5 random offline members with dicebear avatars
async function loadOfflineMembers(totalCount) {
    const listEl = document.getElementById('offlineMembersList');
    if (!listEl) return;

    listEl.innerHTML = `
        <div style="display: flex; justify-content: center; padding: 1rem;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--forum-text-muted)" stroke-width="2" stroke-linecap="round">
                <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                <path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite" /></path>
            </svg>
        </div>
    `;

    try {
        const maxOffset = Math.max(0, totalCount - 15);
        const randomOffset = Math.floor(Math.random() * maxOffset);

        const result = await databases.listDocuments(PHASE_ONE_DB, COMMUNITY_COLLECTION, [
            Query.limit(5),
            Query.select(['display_name', '$id']),
            Query.offset(randomOffset)
        ]);

        listEl.innerHTML = '';

        result.documents.forEach(doc => {
            const name = doc.display_name || 'Unknown User';

            const div = document.createElement('div');
            div.className = 'member-item offline';
            div.innerHTML = `
                <div class="member-avatar" style="overflow:hidden;">
                    <img src="${getMemberAvatar(name)}" alt="" style="width:100%;height:100%;border-radius:50%;">
                </div>
                <div class="member-info">
                    <span class="member-name">${escapeHtml(name)}</span>
                </div>
            `;

            div.addEventListener('click', () => showMemberPopup(name));
            listEl.appendChild(div);
        });
    } catch {
        listEl.innerHTML = '<p class="members-note" style="text-align:center;">Failed to load members.</p>';
    }
}

// attaches click handlers to hardcoded online member elements
function setupOnlineMembers() {
    const onlineMembers = document.querySelectorAll('.online-member');
    onlineMembers.forEach(member => {
        member.style.cursor = 'pointer';
        member.addEventListener('click', () => {
            const name = member.dataset.name;
            const role = member.dataset.role;
            const color = member.dataset.color || 'var(--forum-text)';
            showMemberPopup(name, role, color, true);
        });
    });
}

// shows a modal popup with member profile info
function showMemberPopup(name, role = 'Member', color = 'var(--forum-text)', isAdmin = false) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay open';
    overlay.style.zIndex = '9999';

    const bgColor = color.startsWith('var') || color.startsWith('#') ? color : 'var(--forum-divider)';
    const safeName = escapeHtml(name);
    const safeRole = escapeHtml(role);

    const avatarHtml = isAdmin
        ? `<div style="margin: 0 auto 1rem auto; width: 64px; height: 64px; border-radius: 50%; background: ${bgColor}; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: #fff; font-weight: bold;">${safeName.charAt(0).toUpperCase()}</div>`
        : `<div style="margin: 0 auto 1rem auto; width: 64px; height: 64px; border-radius: 50%; overflow: hidden;"><img src="${getMemberAvatar(name, 64)}" alt="" style="width:100%;height:100%;"></div>`;

    overlay.innerHTML = `
        <div class="modal open" style="background: var(--forum-sidebar); border: 1px solid var(--forum-divider); border-radius: 8px; padding: 2rem; min-width: 300px; text-align: center;">
            ${avatarHtml}
            <h3 style="color: ${bgColor === 'var(--forum-divider)' ? 'var(--forum-text)' : bgColor}; font-size: 1.2rem; margin-bottom: 0.5rem;">${safeName}</h3>
            <span style="background: rgba(255,255,255,0.05); color: var(--forum-text-muted); font-size: 0.75rem; padding: 0.2rem 0.6rem; border-radius: 4px; text-transform: uppercase; font-weight: bold; letter-spacing: 0.05em;">${safeRole}</span>

            <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--forum-divider);">
                <button class="nav-btn" style="width: 100%; border-radius: 4px; padding: 0.6rem; border: none; background: #da3533; color: white; font-weight: 600; cursor: pointer; text-align: center; justify-content: center;">Close Profile</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector('button');
    closeBtn.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });
}

// escapes html and converts urls/newlines for message display
function formatMessageContent(content) {
    return content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/\n/g, '<br>');
}

// formats iso timestamp to mm/dd/yyyy h:mm am/pm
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
