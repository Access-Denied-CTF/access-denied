// phase briefing page - shows testing details and start/reset actions
import { account, callFunction } from '../../../src/js/appwrite.js';
import { showToast } from '../../../src/js/toast.js';
import { setBtnLoading, escapeHtml } from '../../../src/js/utils.js';
import { showConfirm } from '../../../src/js/modal.js';
import { mountTestingBanner } from '../../../src/js/testing-banner.js';
import { isTestingPhaseEnabled } from '../../../src/js/testing-config.js';
import { PHASES } from './phase-data.js';

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const phaseNum = parseInt(params.get('phase'));
    const phaseData = PHASES[phaseNum];

    if (!phaseData) {
        showToast('Invalid phase.', 'error');
        setTimeout(() => { window.location.href = '../index.html'; }, 1000);
        return;
    }

    mountTestingBanner({
        text: 'testing access is limited to simple flow checks. hidden challenge details and flag steps are not shown on this branch.'
    });

    const loader = document.getElementById('pageLoader');
    const content = document.getElementById('briefingContent');
    const sandboxOverlay = document.getElementById('sandboxOverlay');

    if (!isTestingPhaseEnabled(phaseNum)) {
        renderPhaseInfo(phaseData);
        renderHoldState(document.getElementById('phaseActions'));
        loader.style.display = 'none';
        content.style.display = '';
        return;
    }

    try {
        await account.get();
    } catch {
        showToast('You need to log in first.', 'error');
        setTimeout(() => { window.location.href = '../login.html'; }, 1000);
        return;
    }

    let phaseInfo;
    try {
        phaseInfo = await callFunction('1-get-phase-info', { phase: phaseNum });
    } catch {
        showToast('Failed to load phase info.', 'error');
        setTimeout(() => { window.location.href = '../index.html'; }, 1500);
        return;
    }

    if (!phaseInfo.ok) {
        showToast(phaseInfo.message || 'You cannot access this phase yet.', 'error');
        setTimeout(() => { window.location.href = '../index.html'; }, 1500);
        return;
    }

    renderPhaseInfo(phaseData);
    renderActions(phaseInfo, phaseData, phaseNum, sandboxOverlay);

    loader.style.display = 'none';
    content.style.display = '';
});

// fills in the phase metadata fields on the page
function renderPhaseInfo(data) {
    document.getElementById('phaseNum').textContent = `PHASE ${data.num}`;
    document.getElementById('phaseTitle').textContent = data.title;
    document.getElementById('phaseTagline').textContent = data.tagline;
    document.getElementById('phaseDesc').innerHTML = data.description;
    document.getElementById('phaseLayers').textContent = data.layers;
    document.getElementById('phaseReward').textContent = data.reward;
    document.getElementById('phaseMascot').src = data.mascotPath;
    document.title = `Phase ${data.num}: ${data.title} - Access Denied? CTF`;

    const settingCard = document.getElementById('phaseSetting');
    if (data.setting && settingCard) {
        settingCard.style.display = '';
        settingCard.innerHTML = `<h3>Setting</h3><p>${escapeHtml(data.setting)}</p>`;
    }

    renderMissionPreview(data);
}

// decides which action state to render based on the testing scope
function renderActions(phaseInfo, phaseData, phaseNum, sandboxOverlay) {
    const container = document.getElementById('phaseActions');
    container.innerHTML = '';

    if (phaseInfo.status === 'started' || phaseInfo.status === 'completed') {
        renderActiveState(container, phaseData, phaseNum, sandboxOverlay, phaseInfo.status);
        return;
    }

    renderReadyState(container, phaseData, phaseNum, sandboxOverlay);
}

// shows the general testing note before the phase is started
function renderMissionPreview(phaseData) {
    const missionCard = document.getElementById('phaseSetting')?.parentElement?.querySelector('.phase-mission-card');
    if (missionCard) return;

    const container = document.getElementById('phaseSetting');
    if (!container) return;

    const card = document.createElement('div');
    card.className = 'phase-mission-card';
    card.id = 'missionPreview';
    card.innerHTML = `<h3>Testing</h3>${phaseData.qaMission}${renderTestingScopeNotice()}${renderFollowUpNote(phaseData)}`;
    container.after(card);
}

// shows the hold state for phases outside the current testing scope
function renderHoldState(container) {
    const card = document.createElement('div');
    card.className = 'phase-mission-card';
    card.innerHTML = `
        <h3>Testing Hold</h3>
        <p>This phase is intentionally withheld on the testing branch.</p>
        <p class="testing-inline-note">Use phases 1 and 2 to check the active web flow. Later content stays closed here.</p>
    `;
    container.appendChild(card);
}

// shows the testing notes and action buttons for active phases
function renderActiveState(container, phaseData, phaseNum, sandboxOverlay, status) {
    const preview = document.getElementById('missionPreview');
    if (preview) preview.remove();

    const card = document.createElement('div');
    card.className = 'phase-mission-card';
    card.innerHTML = `
        <h3>${status === 'completed' ? 'Testing Ready' : 'Testing'}</h3>
        ${phaseData.qaMission}
        ${renderTestingScopeNotice()}
        <p class="testing-inline-note">${escapeHtml(phaseData.qaActionNote)}</p>
        ${renderFollowUpNote(phaseData)}
    `;
    container.appendChild(card);

    renderOpenButton(container, phaseData);
    renderResetButton(container, phaseNum, sandboxOverlay);
}

// renders a clear and bold note that testing branch hides exact challenge objectives
function renderTestingScopeNotice() {
    return `
        <p class="testing-scope-note">
            <strong>Testing Notice:</strong>
            In the <strong>testing</strong> branch, the exact required objective for each phase is intentionally hidden.
            In the <strong>live competition</strong>, what you must do in every phase will be shown clearly.
        </p>
    `;
}

// shows the start button for phases that are not yet started
function renderReadyState(container, phaseData, phaseNum, sandboxOverlay) {
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'auth-btn';
    startBtn.textContent = 'Start Testing Session';
    startBtn.id = 'startPhaseBtn';

    startBtn.addEventListener('click', async () => {
        setBtnLoading(startBtn, true, 'Start Testing Session');
        sandboxOverlay.style.display = 'flex';
        try {
            const result = await callFunction(`${phaseNum}-start-phase`, { phase: phaseNum });
            if (result.ok) {
                if (phaseData.phaseUrl) {
                    window.open(phaseData.phaseUrl, '_blank');
                }
                setTimeout(() => window.location.reload(), 500);
            } else {
                showToast(result.message || 'Failed to start phase.', 'error');
                sandboxOverlay.style.display = 'none';
                setBtnLoading(startBtn, false, 'Start Testing Session');
            }
        } catch {
            showToast('Failed to start phase. Try again.', 'error');
            sandboxOverlay.style.display = 'none';
            setBtnLoading(startBtn, false, 'Start Testing Session');
        }
    });

    container.appendChild(startBtn);
}

// renders the phase follow-up note when one exists
function renderFollowUpNote(phaseData) {
    if (!phaseData.testingFollowUp) {
        return '';
    }

    return `<p class="testing-inline-note">${escapeHtml(phaseData.testingFollowUp)}</p>`;
}

// shows the open phase button when a testing session already exists
function renderOpenButton(container, phaseData) {
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'auth-btn';
    openBtn.textContent = 'Open Phase';
    openBtn.style.backgroundColor = 'var(--dark)';

    openBtn.addEventListener('click', () => {
        if (phaseData.phaseUrl) {
            window.open(phaseData.phaseUrl, '_blank');
        }
    });

    container.appendChild(openBtn);
}

// shows the sandbox reset button for active testing sessions
function renderResetButton(container, phaseNum, sandboxOverlay) {
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'auth-btn reset-btn';
    resetBtn.textContent = 'Reset Sandbox';

    resetBtn.addEventListener('click', async () => {
        const confirmed = await showConfirm(
            'Reset Sandbox?',
            'This will regenerate your environment. Are you sure?',
            'Reset',
            'Cancel'
        );
        if (!confirmed) return;

        setBtnLoading(resetBtn, true, 'Reset Sandbox');
        sandboxOverlay.style.display = 'flex';

        try {
            const result = await callFunction(`${phaseNum}-start-phase`, { phase: phaseNum, reset: true });
            if (result.ok) {
                showToast('Sandbox reset.', 'success');
                setTimeout(() => window.location.reload(), 1000);
            } else {
                showToast(result.message || 'Reset failed.', 'error');
                sandboxOverlay.style.display = 'none';
                setBtnLoading(resetBtn, false, 'Reset Sandbox');
            }
        } catch {
            showToast('Reset failed. Try again.', 'error');
            sandboxOverlay.style.display = 'none';
            setBtnLoading(resetBtn, false, 'Reset Sandbox');
        }
    });

    container.appendChild(resetBtn);
}
