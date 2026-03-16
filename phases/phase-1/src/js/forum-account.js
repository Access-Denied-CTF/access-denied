// phase-1 forum account page - shows the player's assigned community identity
import { databases } from './forum-appwrite.js';
import { Query } from 'appwrite';
import { mountTestingBanner } from '../../../../src/js/testing-banner.js';
import { sanitizeMemberProfile } from './testing-profile.js';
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
        text: 'account layout, loading states, and mobile navigation are testable here. sensitive profile values stay masked on this branch.'
    });

    const user = await requireAuth();
    if (!user) return;

    const loader = document.getElementById('accountLoader');
    const details = document.getElementById('accountDetails');

    try {
        const { callFunction } = await import('../../../../src/js/appwrite.js');
        const phaseInfo = await callFunction('1-get-phase-info', { phase: 1 });

        if (!phaseInfo.ok || phaseInfo.status !== 'started' || !phaseInfo.assignedUsername) {
            throw new Error('No assignment data');
        }

        const assignedUsername = phaseInfo.assignedUsername;

        const memberDocs = await databases.listDocuments(PHASE_ONE_DB, COMMUNITY_COLLECTION, [
            Query.equal('username', [assignedUsername]),
            Query.limit(1)
        ]);

        if (memberDocs.total === 0) {
            throw new Error('Member not found');
        }

        const member = sanitizeMemberProfile(memberDocs.documents[0]);

        document.getElementById('sidebarUsername').textContent = member.username;
        document.getElementById('sidebarAvatar').innerHTML = `<img src="${getMemberAvatar(member.username, 32)}" alt="" style="width:100%;height:100%;border-radius:50%;">`;
        document.getElementById('accountAvatar').innerHTML = `<img src="${getMemberAvatar(member.username, 80)}" alt="" style="width:100%;height:100%;border-radius:50%;">`;
        document.getElementById('accountDisplayName').textContent = member.display_name;
        document.getElementById('accountRole').textContent = member.role;
        document.getElementById('fieldUsername').textContent = member.username;
        document.getElementById('fieldDisplayName').textContent = member.display_name;
        document.getElementById('fieldEmail').textContent = member.email;
        document.getElementById('fieldPhone').textContent = member.phone;
        document.getElementById('fieldRecovery').textContent = member.recovery_phrase;
        document.getElementById('fieldJoinDate').textContent = formatDate(member.join_date);
        document.getElementById('fieldBio').textContent = member.bio || 'No bio set.';

    } catch {
        const prefs = user.prefs || {};
        const handle = prefs.handle || user.name || 'Unknown';
        document.getElementById('sidebarUsername').textContent = handle;
        document.getElementById('sidebarAvatar').innerHTML = `<img src="${getMemberAvatar(handle, 32)}" alt="" style="width:100%;height:100%;border-radius:50%;">`;
        document.getElementById('accountAvatar').innerHTML = `<img src="${getMemberAvatar(handle, 80)}" alt="" style="width:100%;height:100%;border-radius:50%;">`;
        document.getElementById('fieldUsername').textContent = 'Error loading profile data';
    }

    loader.style.display = 'none';
    details.style.display = '';
});
