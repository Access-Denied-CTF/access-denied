// teams.js - Handles all teams related UI logic for the account page
import { teams, callFunction } from './appwrite.js';
import { showToast } from './toast.js';

export let currentTeam = null;

// DOM Elements
const teamLoader = document.getElementById('teamLoader');
const noTeamState = document.getElementById('noTeamState');
const hasTeamState = document.getElementById('hasTeamState');
const createTeamBtn = document.getElementById('createTeamBtn');
const teamNameInput = document.getElementById('teamNameInput');
const saveTeamNameBtn = document.getElementById('saveTeamNameBtn');
const teamPhaseDisplay = document.getElementById('teamPhaseDisplay');
const teamCount = document.getElementById('teamCount');
const teamMembersList = document.getElementById('teamMembersList');
const inviteLinkInput = document.getElementById('inviteLinkInput');
const copyInviteBtn = document.getElementById('copyInviteBtn');
const regenInviteBtn = document.getElementById('regenInviteBtn');
const leaveTeamBtn = document.getElementById('leaveTeamBtn');

// Modal Elements
const modalsContainer = document.getElementById('modalsContainer');
const inviteModal = document.getElementById('inviteModal');
const acceptInviteBtn = document.getElementById('acceptInviteBtn');
const declineInviteBtn = document.getElementById('declineInviteBtn');

const createTeamModal = document.getElementById('createTeamModal');
const createTeamModalInput = document.getElementById('createTeamModalInput');
const cancelCreateTeamBtn = document.getElementById('cancelCreateTeamBtn');
const confirmCreateTeamBtn = document.getElementById('confirmCreateTeamBtn');

const confirmModal = document.getElementById('confirmModal');
const confirmModalTitle = document.getElementById('confirmModalTitle');
const confirmModalDesc = document.getElementById('confirmModalDesc');
const cancelConfirmBtn = document.getElementById('cancelConfirmBtn');
const acceptConfirmBtn = document.getElementById('acceptConfirmBtn');

function setLoader(state) {
    if (teamLoader) teamLoader.style.display = state ? 'flex' : 'none';
    if (noTeamState && state) noTeamState.style.display = 'none';
    if (hasTeamState && state) hasTeamState.style.display = 'none';
}

function generateAvatar(seed) {
    return `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;
}

// spinner svg for inside buttons
function spinnerSvg(size = 20, color = "currentColor") {
    return `<svg class="btn-spinner" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" style="vertical-align: middle;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
}

export async function initTeams() {
    setLoader(true);
    await fetchAndRenderTeam(); // get user team first
    await checkInviteLink();    // check invite using team context
    setupEventListeners();
}

async function checkInviteLink() {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteParam = urlParams.get('invite');

    if (inviteParam) {
        // format expected: teamId_inviteToken
        const parts = inviteParam.split('_');
        if (parts.length === 2) {
            const inviteTeamId = parts[0];

            if (currentTeam) {
                if (currentTeam.$id === inviteTeamId) {
                    showToast('You are already in this team!', 'info');
                } else {
                    showToast('You are already in another team. Leave it first to join a new one.', 'error');
                }
                window.history.replaceState({}, document.title, window.location.pathname);
                return;
            }

            inviteModal.style.display = 'flex';

            acceptInviteBtn.onclick = async () => {
                const originalText = acceptInviteBtn.textContent;
                acceptInviteBtn.disabled = true;
                acceptInviteBtn.innerHTML = spinnerSvg(20, "white");

                try {
                    const res = await callFunction('teams-join', {
                        teamId: parts[0],
                        inviteToken: parts[1]
                    });

                    if (res.ok) {
                        showToast('Joined team successfully!', 'success');
                        inviteModal.style.display = 'none';
                        window.history.replaceState({}, document.title, window.location.pathname);
                        setLoader(true);
                        await fetchAndRenderTeam();
                    } else {
                        showToast(res.message || 'Failed to join team.', 'error');
                    }
                } catch (err) {
                    showToast(err.message, 'error');
                } finally {
                    acceptInviteBtn.disabled = false;
                    acceptInviteBtn.textContent = originalText;
                }
            };

            declineInviteBtn.onclick = () => {
                inviteModal.style.display = 'none';
                window.history.replaceState({}, document.title, window.location.pathname);
            };
        }
    }
}

async function fetchAndRenderTeam() {
    try {
        // Appwrite user can list the teams they belong to
        const userTeams = await teams.list();

        if (userTeams.total > 0) {
            currentTeam = userTeams.teams[0]; // strictly 1 team per user for this UI

            // fetch members and prefs
            const membersList = await teams.listMemberships(currentTeam.$id);
            const teamPrefs = currentTeam.prefs || {};

            renderHasTeamState(currentTeam, membersList.memberships, teamPrefs);
        } else {
            currentTeam = null;
            renderNoTeamState();
        }
    } catch (err) {
        console.error("Error fetching team data:", err);
        showToast('Failed to load team data.', 'error');
        renderNoTeamState();
    }
}

function renderNoTeamState() {
    setLoader(false);
    noTeamState.style.display = 'flex';
    hasTeamState.style.display = 'none';
}

function renderHasTeamState(team, members, prefs) {
    setLoader(false);
    noTeamState.style.display = 'none';
    hasTeamState.style.display = 'flex';

    // update simple stats
    teamNameInput.value = team.name;
    teamPhaseDisplay.textContent = prefs.phase || '0';
    teamCount.textContent = `${members.length} / 3`; // Max 3 members limit

    // invite link
    const inviteDomain = window.location.origin + window.location.pathname;
    const token = prefs.inviteToken || '';
    inviteLinkInput.value = `${inviteDomain}?invite=${team.$id}_${token}`;

    // render members list
    teamMembersList.innerHTML = '';
    members.forEach(member => {
        // users don't have public avatars by default in teams so we fall back to dicebear based on their id
        // wait, we update their pref.avatar in update-profile!
        // sadly teams.listMemberships doesn't return full user prefs, just name, email, userId etc.
        // we'll just use their name as seed or empty string for dicebear if we cant get it

        const memberName = member.userName || member.userName || 'Unknown Hacker';
        const memberEmail = member.userEmail || 'Hidden';
        const avatar = generateAvatar(member.userId || memberName);

        const badge = member.roles.includes('owner') ? `<span class="team-badge">Creator</span>` : '';

        const row = document.createElement('div');
        row.className = 'team-member-row';
        row.innerHTML = `
            <img src="${avatar}" alt="Avatar" class="team-member-avatar">
            <div class="team-member-info">
                <span class="team-member-name">${memberName} ${badge}</span>
                <span class="team-member-email">${memberEmail}</span>
            </div>
        `;
        teamMembersList.appendChild(row);
    });

    saveTeamNameBtn.disabled = true;
}

function setupEventListeners() {

    // Create Team
    if (createTeamBtn) {
        createTeamBtn.addEventListener('click', () => {
            createTeamModalInput.value = "Anonymous Hackers";
            createTeamModal.style.display = 'flex';

            cancelCreateTeamBtn.onclick = () => {
                createTeamModal.style.display = 'none';
            };

            confirmCreateTeamBtn.onclick = async () => {
                const desiredName = createTeamModalInput.value.trim() || 'Anonymous Hackers';
                createTeamModal.style.display = 'none';

                const originalText = createTeamBtn.textContent;
                createTeamBtn.disabled = true;
                createTeamBtn.innerHTML = spinnerSvg(20, "white");

                try {
                    const res = await callFunction('teams-create', { name: desiredName });
                    if (res.ok) {
                        showToast('Team Created!', 'success');
                        await fetchAndRenderTeam();
                    } else {
                        showToast(res.message || 'Failed to create team.', 'error');
                    }
                } catch (err) {
                    showToast(err.message, 'error');
                } finally {
                    createTeamBtn.disabled = false;
                    createTeamBtn.textContent = originalText;
                }
            };
        });
    }

    // Check name changes
    if (teamNameInput) {
        teamNameInput.addEventListener('input', () => {
            if (currentTeam && teamNameInput.value.trim() !== currentTeam.name) {
                saveTeamNameBtn.disabled = false;
            } else {
                saveTeamNameBtn.disabled = true;
            }
        });
    }

    // Save Name
    if (saveTeamNameBtn) {
        saveTeamNameBtn.addEventListener('click', async () => {
            if (!currentTeam) return;
            const newName = teamNameInput.value.trim();
            if (!newName) {
                showToast("Team name cannot be empty.", "error");
                return;
            }

            const originalText = saveTeamNameBtn.textContent;
            saveTeamNameBtn.disabled = true;
            saveTeamNameBtn.innerHTML = spinnerSvg(18, "white");

            try {
                const res = await callFunction('teams-update', {
                    teamId: currentTeam.$id,
                    action: 'update_name',
                    teamName: newName
                });

                if (res.ok) {
                    showToast('Team name updated!', 'success');
                    currentTeam.name = newName;
                    saveTeamNameBtn.disabled = true;
                } else {
                    showToast(res.message || 'Failed to update name.', 'error');
                    saveTeamNameBtn.disabled = false;
                }
            } catch (err) {
                showToast(err.message, 'error');
                saveTeamNameBtn.disabled = false;
            } finally {
                saveTeamNameBtn.textContent = originalText;
            }
        });
    }

    // copy invite link
    if (copyInviteBtn) {
        copyInviteBtn.addEventListener('click', () => {
            if (!inviteLinkInput.value) return;
            navigator.clipboard.writeText(inviteLinkInput.value)
                .then(() => showToast('Link copied to clipboard!', 'success'))
                .catch(() => showToast('Failed to copy link.', 'error'));
        });
    }

    // regenerate invite link
    if (regenInviteBtn) {
        regenInviteBtn.addEventListener('click', () => {
            if (!currentTeam) return;

            confirmModalTitle.textContent = "Regenerate Link?";
            confirmModalDesc.textContent = "Are you sure? The old invite link will stop working instantly.";
            confirmModal.style.display = 'flex';

            cancelConfirmBtn.onclick = () => {
                confirmModal.style.display = 'none';
            };

            acceptConfirmBtn.onclick = async () => {
                confirmModal.style.display = 'none';
                regenInviteBtn.disabled = true;

                try {
                    const res = await callFunction('teams-update', {
                        teamId: currentTeam.$id,
                        action: 'regenerate_link'
                    });

                    if (res.ok) {
                        showToast('Invite link regenerated!', 'success');
                        // update UI simply
                        const inviteDomain = window.location.origin + window.location.pathname;
                        inviteLinkInput.value = `${inviteDomain}?invite=${currentTeam.$id}_${res.inviteToken}`;
                    } else {
                        showToast(res.message || 'Failed to regenerate link.', 'error');
                    }
                } catch (err) {
                    showToast(err.message, 'error');
                } finally {
                    regenInviteBtn.disabled = false;
                }
            };
        });
    }

    // leave team
    if (leaveTeamBtn) {
        leaveTeamBtn.addEventListener('click', () => {
            if (!currentTeam) return;

            confirmModalTitle.textContent = "Leave Team?";
            confirmModalDesc.textContent = "Are you sure you want to leave this team? If you are the last member, the team will be deleted FOREVER.";
            confirmModal.style.display = 'flex';

            cancelConfirmBtn.onclick = () => {
                confirmModal.style.display = 'none';
            };

            acceptConfirmBtn.onclick = async () => {
                confirmModal.style.display = 'none';

                const originalText = leaveTeamBtn.textContent;
                leaveTeamBtn.disabled = true;
                leaveTeamBtn.innerHTML = spinnerSvg(20, "white");

                try {
                    const res = await callFunction('teams-leave', {
                        teamId: currentTeam.$id
                    });

                    if (res.ok) {
                        showToast('Left the team.', 'success');
                        currentTeam = null;
                        await fetchAndRenderTeam();
                    } else {
                        showToast(res.message || 'Failed to leave team.', 'error');
                    }
                } catch (err) {
                    showToast(err.message, 'error');
                } finally {
                    leaveTeamBtn.disabled = false;
                    leaveTeamBtn.textContent = originalText;
                }
            };
        });
    }
}
