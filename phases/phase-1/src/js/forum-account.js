import { account, databases } from './forum-appwrite.js';
import { Query } from 'appwrite';

const PHASE_ONE_DB = 'PhaseOne';
const COMMUNITY_COLLECTION = 'community-members';

document.addEventListener('DOMContentLoaded', async () => {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    if (mobileMenuBtn && sidebar && sidebarOverlay) {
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

    let user;
    try {
        user = await account.get();
    } catch {
        window.location.href = '../../login.html';
        return;
    }

    const loader = document.getElementById('accountLoader');
    const details = document.getElementById('accountDetails');

    try {
        const { callFunction } = await import('../../../../src/js/appwrite.js');
        const startData = await callFunction('1-start-phase', { phase: 1 });

        if (!startData.ok || !startData.assignedUsername) {
            throw new Error('No assignment data');
        }

        const assignedUsername = startData.assignedUsername;

        const memberDocs = await databases.listDocuments(PHASE_ONE_DB, COMMUNITY_COLLECTION, [
            Query.equal('username', [assignedUsername]),
            Query.limit(1)
        ]);

        if (memberDocs.total === 0) {
            throw new Error('Member not found');
        }

        const member = memberDocs.documents[0];

        document.getElementById('sidebarUsername').textContent = member.username;
        document.getElementById('sidebarAvatar').textContent = member.display_name.charAt(0).toUpperCase();
        document.getElementById('accountAvatar').textContent = member.display_name.charAt(0).toUpperCase();
        document.getElementById('accountRole').textContent = member.role;
        document.getElementById('fieldUsername').textContent = member.username;
        document.getElementById('fieldDisplayName').textContent = member.display_name;
        document.getElementById('fieldEmail').textContent = member.email;
        document.getElementById('fieldPhone').textContent = member.phone;
        document.getElementById('fieldRecovery').textContent = member.recovery_phrase;
        document.getElementById('fieldJoinDate').textContent = formatDate(member.join_date);
        document.getElementById('fieldBio').textContent = member.bio || 'No bio set.';

    } catch (err) {
        const prefs = user.prefs || {};
        const handle = prefs.handle || user.name || 'Unknown';
        document.getElementById('sidebarUsername').textContent = handle;
        document.getElementById('sidebarAvatar').textContent = handle.charAt(0).toUpperCase();
        document.getElementById('accountAvatar').textContent = handle.charAt(0).toUpperCase();
        document.getElementById('fieldUsername').textContent = 'Error loading profile data';
    }

    loader.style.display = 'none';
    details.style.display = '';
});

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}
