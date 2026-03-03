// teams.js - all the team UI logic for the account page
// uses our custom modal system instead of those nasty browser popups
import { teams, callFunction } from './appwrite.js';
import { showToast } from './toast.js';
import { showConfirm, showPrompt, showInviteModal } from './modal.js';

export let currentTeam = null;

// DOM refs
const teamLoader = document.getElementById('teamLoader');
const noTeamState = document.getElementById('noTeamState');
const hasTeamState = document.getElementById('hasTeamState');
const createTeamBtn = document.getElementById('createTeamBtn');
const teamNameInput = document.getElementById('teamNameInput');
const saveTeamNameBtn = document.getElementById('saveTeamNameBtn');
const teamCount = document.getElementById('teamCount');
const teamMembersList = document.getElementById('teamMembersList');
const inviteLinkInput = document.getElementById('inviteLinkInput');
const copyInviteBtn = document.getElementById('copyInviteBtn');
const regenInviteBtn = document.getElementById('regenInviteBtn');
const leaveTeamBtn = document.getElementById('leaveTeamBtn');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const soloProgressSection = document.getElementById('soloProgressSection');
const soloProgressFill = document.getElementById('soloProgressFill');
const soloProgressText = document.getElementById('soloProgressText');

// spinner svg for inside buttons
function spinnerSvg(size = 20, color = "currentColor") {
    return `<svg class="btn-spinner" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" style="vertical-align: middle;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
}

function setLoader(state) {
    if (teamLoader) teamLoader.style.display = state ? 'flex' : 'none';
    if (noTeamState && state) noTeamState.style.display = 'none';
    if (hasTeamState && state) hasTeamState.style.display = 'none';
}

export async function initTeams() {
    setLoader(true);
    await fetchAndRenderTeam();
    await checkInviteLink();
    setupEventListeners();
}

// checks if there's an invite token in the URL and shows the join modal
async function checkInviteLink() {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteParam = urlParams.get('invite');

    if (!inviteParam) return;

    // format: teamId_inviteToken
    const parts = inviteParam.split('_');
    if (parts.length !== 2) return;

    const inviteTeamId = parts[0];

    // if user already has a team, show appropriate message
    if (currentTeam) {
        if (currentTeam.$id === inviteTeamId) {
            showToast('You are already in this team!', 'info');
        } else {
            showToast('You are already in another team. Leave it first to join a new one.', 'error');
        }
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
    }

    // show our custom invite modal
    showInviteModal(
        // on confirm (join)
        async (modal) => {
            modal.setLoading(true);
            try {
                const res = await callFunction('teams-join', {
                    teamId: parts[0],
                    inviteToken: parts[1]
                });

                if (res.ok) {
                    showToast('Joined team successfully!', 'success');
                    modal.close();
                    window.history.replaceState({}, document.title, window.location.pathname);
                    setLoader(true);
                    await fetchAndRenderTeam();
                } else {
                    modal.close();
                    window.history.replaceState({}, document.title, window.location.pathname);
                    showToast(res.message || 'Failed to join team.', 'error');
                }
            } catch (err) {
                modal.close();
                window.history.replaceState({}, document.title, window.location.pathname);
                showToast(err.message, 'error');
            }
        },
        // on decline
        () => {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    );
}

// fetches team data and renders the right state
async function fetchAndRenderTeam() {
    try {
        const userTeams = await teams.list();

        if (userTeams.total > 0) {
            currentTeam = userTeams.teams[0];

            // get real member data from our secure function
            try {
                const memberData = await callFunction('get-team-members', {
                    teamId: currentTeam.$id
                });

                if (memberData.ok) {
                    renderHasTeamState(currentTeam, memberData.members, memberData.progress);
                } else {
                    // fallback: use basic team data if function fails
                    renderHasTeamStateFallback(currentTeam);
                }
            } catch (err) {
                console.error('get-team-members failed, using fallback:', err);
                renderHasTeamStateFallback(currentTeam);
            }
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

async function renderNoTeamState() {
    setLoader(false);
    noTeamState.style.display = 'flex';
    hasTeamState.style.display = 'none';

    // fetch solo progress (only when not in a team)
    try {
        const result = await callFunction('check-progress', {});
        if (result.ok && soloProgressSection) {
            soloProgressSection.style.display = '';
            updateSoloProgressBar(result.max_phase);
        }
    } catch (err) {
        console.error('Could not fetch solo progress:', err);
    }
}

// updates the solo progress bar for users without a team
function updateSoloProgressBar(phase) {
    if (!soloProgressFill || !soloProgressText) return;

    const totalPhases = 4;
    const percentage = Math.min((phase / totalPhases) * 100, 100);
    soloProgressFill.style.width = `${percentage}%`;

    if (phase === 0) {
        soloProgressText.textContent = 'No phases completed yet';
    } else if (phase >= totalPhases) {
        soloProgressText.textContent = 'All phases completed!';
    } else {
        soloProgressText.textContent = `Phase ${phase} of ${totalPhases} completed`;
    }
}

// main render with real member data from our function
function renderHasTeamState(team, members, progress) {
    setLoader(false);
    noTeamState.style.display = 'none';
    hasTeamState.style.display = 'flex';

    teamNameInput.value = team.name;
    teamCount.textContent = `${members.length} / 3`;

    // invite link
    const inviteDomain = window.location.origin + window.location.pathname;
    const token = team.prefs?.inviteToken || '';
    inviteLinkInput.value = `${inviteDomain}?invite=${team.$id}_${token}`;

    // render progress bar (4 phases total)
    const phase = progress?.max_phase || 0;
    updateProgressBar(phase);

    // render members list with real data
    teamMembersList.innerHTML = '';
    members.forEach(member => {
        const avatar = member.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${member.userId}`;
        const badge = member.isOwner ? `<span class="team-badge">Creator</span>` : '';

        const row = document.createElement('div');
        row.className = 'team-member-row';
        row.innerHTML = `
            <img src="${avatar}" alt="Avatar" class="team-member-avatar">
            <div class="team-member-info">
                <span class="team-member-name">${member.name || 'Unknown Hacker'} ${badge}</span>
                <span class="team-member-email">${member.email || 'Hidden'}</span>
            </div>
        `;
        teamMembersList.appendChild(row);
    });

    saveTeamNameBtn.disabled = true;
}

// fallback render if get-team-members function isnt deployed yet
function renderHasTeamStateFallback(team) {
    setLoader(false);
    noTeamState.style.display = 'none';
    hasTeamState.style.display = 'flex';

    teamNameInput.value = team.name;
    const prefs = team.prefs || {};

    // invite link
    const inviteDomain = window.location.origin + window.location.pathname;
    const token = prefs.inviteToken || '';
    inviteLinkInput.value = `${inviteDomain}?invite=${team.$id}_${token}`;

    updateProgressBar(0);
    teamMembersList.innerHTML = '<p style="opacity: 0.6; font-size: 0.9rem;">Loading members...</p>';
    teamCount.textContent = '? / 3';

    saveTeamNameBtn.disabled = true;
}

// updates the progress bar segments (4 phases)
function updateProgressBar(phase) {
    if (!progressFill || !progressText) return;

    const totalPhases = 4;
    const percentage = Math.min((phase / totalPhases) * 100, 100);
    progressFill.style.width = `${percentage}%`;

    if (phase === 0) {
        progressText.textContent = 'No phases completed yet';
    } else if (phase >= totalPhases) {
        progressText.textContent = 'All phases completed!';
    } else {
        progressText.textContent = `Phase ${phase} of ${totalPhases} completed`;
    }
}

function setupEventListeners() {

    // Create Team - uses our custom prompt modal now
    if (createTeamBtn) {
        createTeamBtn.addEventListener('click', async () => {
            const desiredName = await showPrompt(
                'Name Your Squad',
                'Pick a cool name for your hacker team (max 32 chars)',
                'e.g. Shadow Raccoons',
                'Anonymous Hackers'
            );

            // null means they cancelled
            if (desiredName === null) return;

            const originalText = createTeamBtn.textContent;
            createTeamBtn.disabled = true;
            createTeamBtn.innerHTML = spinnerSvg(20, "white");

            try {
                const res = await callFunction('teams-create', { name: desiredName || 'Anonymous Hackers' });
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
        });
    }

    // name input change tracking
    if (teamNameInput) {
        teamNameInput.addEventListener('input', () => {
            if (currentTeam && teamNameInput.value.trim() !== currentTeam.name) {
                saveTeamNameBtn.disabled = false;
            } else {
                saveTeamNameBtn.disabled = true;
            }
        });
    }

    // save team name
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

    // regenerate invite link - uses custom confirm now
    if (regenInviteBtn) {
        regenInviteBtn.addEventListener('click', async () => {
            if (!currentTeam) return;

            const confirmed = await showConfirm(
                'Regenerate Link?',
                'The old invite link will stop working instantly. Anyone who has it wont be able to join anymore.',
                'Regenerate',
                'Keep It'
            );

            if (!confirmed) return;

            regenInviteBtn.disabled = true;

            try {
                const res = await callFunction('teams-update', {
                    teamId: currentTeam.$id,
                    action: 'regenerate_link'
                });

                if (res.ok) {
                    showToast('Invite link regenerated!', 'success');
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
        });
    }

    // leave team - uses custom confirm now
    if (leaveTeamBtn) {
        leaveTeamBtn.addEventListener('click', async () => {
            if (!currentTeam) return;

            const confirmed = await showConfirm(
                'Leave Team?',
                'Are you sure you want to leave? If you are the last member, the team will be deleted FOREVER.',
                'Leave',
                'Stay'
            );

            if (!confirmed) return;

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
        });
    }
}
