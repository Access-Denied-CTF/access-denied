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

    const hash = window.location.hash.replace('#', '');
    if (hash && CHANNEL_TOPICS[hash]) {
        const channelEl = document.querySelector(`.channel-item[data-channel="${hash}"]`);
        if (channelEl) channelEl.click();
    }
});

const CHANNEL_TOPICS = {
    'announcements': 'Admin-only channel. Important updates and community news.',
    'general': 'Talk about anything with the community.',
    'development': 'Code reviews, architecture discussions, and project help.',
    'help': 'Need help with something? Ask here.',
    'off-topic': 'Memes, music, games, and everything else.'
};

const CHANNEL_MESSAGES = {
    'general': [
        { user: 'ByteBandit', avatar: 'B', color: '#5865f2', text: 'anyone else been messing with the new deno release? the performance benchmarks look crazy', time: '03/15/2020 2:30 PM' },
        { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'yeah tried it yesterday. still some compatibility issues with npm packages tho', time: '03/15/2020 2:34 PM' },
        { user: 'WhiteHat_99', avatar: 'W', color: '#e67e22', text: 'honestly im still on node 12 lts and my life is fine lol', time: '03/15/2020 2:41 PM' },
        { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'node 12 is solid but you should at least try the es modules support in node 14', time: '03/15/2020 3:05 PM' },
        { user: 'ByteBandit', avatar: 'B', color: '#5865f2', text: 'does anyone use typescript for personal projects or just at work? trying to decide if its worth it for my side project', time: '03/15/2020 4:12 PM' },
        { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'typescript is a must for anything bigger than a script. the type safety alone saves hours of debugging', time: '03/15/2020 4:20 PM' },
        { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: '100% agree. also the autocomplete in vscode with ts is just something else', time: '03/15/2020 4:22 PM' },
    ],
    'development': [
        { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'just pushed a PR for the auth middleware refactor. can someone review?', time: '04/02/2020 10:15 AM' },
        { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'sure ill take a look after lunch. is it on the main repo?', time: '04/02/2020 10:30 AM' },
        { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'yeah PR #47. mainly just separating the jwt verification from the session handler', time: '04/02/2020 10:32 AM' },
        { user: 'WhiteHat_99', avatar: 'W', color: '#e67e22', text: 'good call on separating those. the current implementation was getting hard to test', time: '04/02/2020 11:00 AM' },
        { user: 'ByteBandit', avatar: 'B', color: '#5865f2', text: 'question: should we use redis for session storage or is the current in-memory approach fine for our scale?', time: '04/02/2020 2:15 PM' },
        { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'for now in-memory is fine but if we plan to scale horizontally we will need redis or something similar', time: '04/02/2020 2:30 PM' },
    ],
    'help': [
        { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'hey does anyone know how to fix CORS issues when calling an api from localhost?', time: '03/20/2020 9:00 AM' },
        { user: 'WhiteHat_99', avatar: 'W', color: '#e67e22', text: 'you need to set the Access-Control-Allow-Origin header on your server side. what backend are you using?', time: '03/20/2020 9:05 AM' },
        { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'express. i thought i had cors middleware but its still blocking', time: '03/20/2020 9:08 AM' },
        { user: 'WhiteHat_99', avatar: 'W', color: '#e67e22', text: 'try app.use(cors({ origin: true, credentials: true })). also make sure cors() is called before your routes', time: '03/20/2020 9:12 AM' },
        { user: 'NullPointer', avatar: 'N', color: '#9b59b6', text: 'that was it!! cors was after my routes. thank you so much 🙏', time: '03/20/2020 9:20 AM' },
    ],
    'off-topic': [
        { user: 'ByteBandit', avatar: 'B', color: '#5865f2', text: 'just binged the entire mr robot series. why did nobody tell me about this show earlier', time: '06/10/2020 11:30 PM' },
        { user: 'Tracer', avatar: 'T', color: '#5865f2', text: 'MR ROBOT IS PEAK TELEVISION. the hacking scenes are actually accurate which is wild for a tv show', time: '06/10/2020 11:35 PM' },
        { user: 'x0r_m4ster', avatar: 'X', color: '#e74c3c', text: 'season 2 is a bit slow but season 3 and 4 make up for it. the single take episode is a masterpiece', time: '06/10/2020 11:42 PM' },
        { user: 'WhiteHat_99', avatar: 'W', color: '#e67e22', text: 'the social engineering scenes hit different when youve actually done pentesting lol', time: '06/11/2020 12:01 AM' },
        { user: 'ByteBandit', avatar: 'B', color: '#5865f2', text: 'also can we talk about how good the soundtrack is?? mac quayle went crazy', time: '06/11/2020 12:10 AM' },
    ]
};

function setupChannels() {
    const channels = document.querySelectorAll('.channel-item');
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
            if (channelTopic) channelTopic.textContent = CHANNEL_TOPICS[channelName] || '';

            if (channelName === 'announcements') {
                if (messageInput) messageInput.placeholder = 'This channel is read-only';
                renderMessages();
            } else {
                if (messageInput) messageInput.placeholder = 'Message #' + channelName;
                renderChannelMessages(channelName);
            }
        });
    });
}

function renderChannelMessages(channelName) {
    const container = document.getElementById('messagesContainer');
    container.innerHTML = '';

    const msgs = CHANNEL_MESSAGES[channelName];
    if (!msgs || msgs.length === 0) {
        container.innerHTML = `
            <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; color: var(--forum-text-muted); padding: 2rem;">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 1rem; opacity: 0.3;">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <p>No messages yet. Be the first to say something!</p>
            </div>
        `;
        return;
    }

    msgs.forEach(msg => {
        const group = document.createElement('div');
        group.className = 'message-group';
        group.innerHTML = `
            <div class="message-wrapper">
                <div class="message-avatar" style="background-color: ${msg.color}">${msg.avatar}</div>
                <div class="message-body">
                    <div class="message-header">
                        <span class="message-author" style="color: ${msg.color}">${msg.user}</span>
                        <span class="message-timestamp">${msg.time}</span>
                    </div>
                    <div class="message-text">${formatMessageContent(msg.text)}</div>
                </div>
            </div>
        `;
        container.appendChild(group);
    });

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
    container.innerHTML = '';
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
                    ${renderReactions(msg.reactions)}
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

function renderReactions(reactions) {
    if (!reactions || reactions.length === 0) return '';
    const pills = reactions.map(r =>
        `<span class="reaction-pill"><span class="reaction-emoji">${r.emoji}</span><span class="reaction-count">${r.count}</span></span>`
    ).join('');
    return `<div class="reactions-row">${pills}</div>`;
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
