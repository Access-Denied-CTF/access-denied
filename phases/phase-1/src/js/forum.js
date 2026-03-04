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
            }
        });
    });
}

const GENERAL_MESSAGES = [
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'yo has anyone tried the new Bun runtime? been hearing good things' },
    { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'yeah it is surprisingly fast for running tests, switched last week and no regrets' },
    { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'i still dont trust it for production tbh. node has been solid for years' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'speaking of production, anyone have a good Dockerfile template for node apps? mine keeps being 800MB lol' },
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'use alpine base image, mine is like 120MB\nFROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nCMD ["node", "index.js"]' },
    { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'dont forget to add a .dockerignore or you will copy node_modules into the image and it will be massive again' },
    { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'add multi-stage builds too if you want to get really lean' },
    { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'off topic but did anyone see the new VS Code update? the sticky scroll feature is actually game changing' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'i use neovim and will not apologize for it' },
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'here we go again...' },
    { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'vim gang rise up' },
    { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'i just want my code to compile i dont care what editor it was written in \ud83d\ude02' },
    { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'fair point. anyway, anyone working on anything cool this weekend?' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'building a CLI tool to automate my homelab backups. nothing fancy but it saves me 20 minutes a day' },
    { user: 'ByteBandit', avatar: 'B', color: '#e67e22', text: 'nice, what stack?' },
    { user: 'WhiteHat_99', avatar: 'W', color: '#1abc9c', text: 'Go, naturally. compiled binaries, no dependencies, perfect for server tools' },
];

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
                <div class="message-avatar" style="background-color: ${msg.color}">${msg.avatar}</div>
                <div class="message-body">
                    <div class="message-header">
                        <span class="message-author" style="color: ${msg.color}">${msg.user}</span>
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
