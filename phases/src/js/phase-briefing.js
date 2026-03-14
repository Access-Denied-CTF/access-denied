// phase briefing page - shows phase details, handles start/verify/reset actions
import { account, callFunction } from '../../../src/js/appwrite.js';
import { showToast } from '../../../src/js/toast.js';
import { setBtnLoading, escapeHtml } from '../../../src/js/utils.js';
import { showConfirm } from '../../../src/js/modal.js';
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

    const loader = document.getElementById('pageLoader');
    const content = document.getElementById('briefingContent');
    const sandboxOverlay = document.getElementById('sandboxOverlay');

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

    renderPhaseInfo(phaseData, phaseNum);
    renderActions(phaseInfo, phaseData, phaseNum, sandboxOverlay);

    loader.style.display = 'none';
    content.style.display = '';
});

// fills in the phase metadata fields on the page
function renderPhaseInfo(data, phaseNum) {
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

    // show general mission text before starting
    renderMissionPreview(phaseNum);
}

// decides which action state to render based on phase status
function renderActions(phaseInfo, phaseData, phaseNum, sandboxOverlay) {
    const container = document.getElementById('phaseActions');
    container.innerHTML = '';

    if (phaseInfo.status === 'completed') {
        renderCompletedState(container, phaseData, phaseNum);
        return;
    }

    if (phaseInfo.status === 'started') {
        renderStartedState(container, phaseData, phaseNum, sandboxOverlay, phaseInfo);
        return;
    }

    renderReadyState(container, phaseData, phaseNum, sandboxOverlay);
}

// shows the general mission text before the phase is started
function renderMissionPreview(phaseNum) {
    const missionCard = document.getElementById('phaseSetting')?.parentElement?.querySelector('.phase-mission-card');
    if (missionCard) return;

    const container = document.getElementById('phaseSetting');
    if (!container) return;

    const card = document.createElement('div');
    card.className = 'phase-mission-card';
    card.id = 'missionPreview';

    let html = '<h3>Your Mission</h3>';
    if (phaseNum === 1) {
        html += `<p>Find a specific member's <strong>recovery phrase</strong> (a second password). The exact member will be revealed once you start the phase.</p>`;
    } else if (phaseNum === 2) {
        html += `<p>Access the <strong>SuperAdmin dashboard</strong> of the Correctora AI employee portal and extract the <strong>AI Provider API Key</strong>. This key controls the company's entire AI grammar engine — losing it means anyone could hijack the service.</p>`;
    } else if (phaseNum === 3) {
        html += `<p>You have a prepaid account at Phantom Reef with barely enough balance for a single kilogram. Your goal: <strong>purchase 8 kg of fish from 8 different species</strong>. The store's checkout system won't let you exceed your balance — or will it?</p>`;
    }

    if (html !== '<h3>Your Mission</h3>') {
        card.innerHTML = html;
        container.after(card);
    }
}

// shows reward links for completed phases
function renderCompletedState(container, phaseData, phaseNum) {
    // remove preview card
    const preview = document.getElementById('missionPreview');
    if (preview) preview.remove();

    const rewardCard = document.createElement('div');
    rewardCard.className = 'reward-card';

    let rewardHtml = '<h3>Phase Complete!</h3>';

    if (phaseNum === 2) {
        rewardHtml += `<p style="font-size:0.9rem;opacity:0.85;margin-bottom:0.5rem;">We'll send your prize details to your email as soon as possible. Stay tuned!</p>`;
    } else if (phaseNum === 3) {
        rewardHtml += `<p style="font-size:0.9rem;opacity:0.85;margin-bottom:0.5rem;">You successfully exploited the checkout system and purchased 8 different species. A prize claim link has been sent to your email. Check your inbox (and spam) for instructions.</p>`;
        rewardHtml += `<p style="font-size:0.8rem;opacity:0.6;margin-bottom:0.5rem;">If you didn't receive the email, contact <a href="mailto:access@mail.denied.online" style="color:var(--abyss-text-secondary, #c4b9a8);">access@mail.denied.online</a></p>`;
    }

    if (phaseData.rewardLinks && phaseData.rewardLinks.length > 0) {
        phaseData.rewardLinks.forEach(link => {
            rewardHtml += `<p><a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a></p>`;
            if (link.note) {
                rewardHtml += `<p style="font-size:0.9rem;opacity:0.8;">${escapeHtml(link.note)}</p>`;
            }
        });
    }

    if (phaseData.rewardNote) {
        rewardHtml += `<p style="margin-top:1rem;font-size:0.95rem;">${escapeHtml(phaseData.rewardNote)}</p>`;
    }

    rewardCard.innerHTML = rewardHtml;
    container.appendChild(rewardCard);
}

// shows mission details, flag input, open/reset buttons for in-progress phases
function renderStartedState(container, phaseData, phaseNum, sandboxOverlay, phaseInfo) {
    // remove preview card since we now show full details
    const preview = document.getElementById('missionPreview');
    if (preview) preview.remove();

    const card = document.createElement('div');
    card.className = 'phase-mission-card';

    let missionHtml = '<h3>Your Mission</h3>';
    if (phaseNum === 1 && phaseInfo.targetUsername) {
        missionHtml += `<p>Find the <strong>recovery phrase (it's something like second password :)</strong> of the member with username: <strong>${escapeHtml(phaseInfo.targetUsername)}</strong></p>`;
    } else if (phaseNum === 2) {
        missionHtml += `<p>Access the <strong>SuperAdmin dashboard</strong> of the Correctora AI employee portal and extract the <strong>AI Provider API Key</strong>. This key controls the company's entire AI grammar engine — losing it means anyone could hijack the service.</p>`;
    } else if (phaseNum === 3) {
        missionHtml += `<p>Purchase <strong>8 kg of fish from 8 different species</strong> at Phantom Reef. Your balance can only cover a single kilogram — find a way around the system.</p>`;
    }
    missionHtml += `<p style="margin-top:0.8rem;font-size:0.95rem;color:var(--grey);">${phaseNum === 3 ? 'Click "Verify Completion" when you\'ve made your purchases.' : 'Enter the flag below when you find it. You can also open the phase in a new tab.'}</p>`;
    card.innerHTML = missionHtml;
    container.appendChild(card);

    // phase 3 uses verification without flag input
    if (phaseNum === 3) {
        const verifyBtn = document.createElement('button');
        verifyBtn.type = 'button';
        verifyBtn.className = 'auth-btn';
        verifyBtn.textContent = 'Verify Completion';
        verifyBtn.id = 'verifyFlagBtn';

        verifyBtn.addEventListener('click', async () => {
            setBtnLoading(verifyBtn, true, 'Verify Completion');
            try {
                const result = await callFunction('3-verify-flag', { phase: 3 });
                if (result.ok && result.correct) {
                    showToast('Correct! Phase completed!', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                } else {
                    showToast(result.message || 'Not enough purchases yet. Keep going.', 'error');
                    setBtnLoading(verifyBtn, false, 'Verify Completion');
                }
            } catch {
                showToast('Verification failed. Try again.', 'error');
                setBtnLoading(verifyBtn, false, 'Verify Completion');
            }
        });
        container.appendChild(verifyBtn);

    } else {
        const flagRow = document.createElement('div');
        flagRow.className = 'flag-input-row';
        const flagInput = document.createElement('input');
        flagInput.type = 'text';
        flagInput.className = 'auth-input';
        flagInput.placeholder = 'Enter the flag here...';
        flagInput.id = 'flagInput';
        const verifyBtn = document.createElement('button');
        verifyBtn.type = 'button';
        verifyBtn.className = 'auth-btn';
        verifyBtn.textContent = 'Verify';
        verifyBtn.id = 'verifyFlagBtn';
        flagRow.appendChild(flagInput);
        flagRow.appendChild(verifyBtn);
        container.appendChild(flagRow);

        // verify flag with double-click protection
        verifyBtn.addEventListener('click', async () => {
            const flag = flagInput.value.trim();
            if (!flag) {
                showToast('Enter the flag first.', 'error');
                return;
            }
            setBtnLoading(verifyBtn, true, 'Verify');
            try {
                const result = await callFunction(`${phaseNum}-verify-flag`, { phase: phaseNum, flag });
                if (result.ok && result.correct) {
                    showToast('Correct! Phase completed!', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                } else {
                    showToast(result.message || 'Incorrect flag. Try again.', 'error');
                    setBtnLoading(verifyBtn, false, 'Verify');
                }
            } catch {
                showToast('Verification failed. Try again.', 'error');
                setBtnLoading(verifyBtn, false, 'Verify');
            }
        });

        flagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') verifyBtn.click();
        });
    }

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'auth-btn';
    openBtn.textContent = 'Open Phase';
    openBtn.style.backgroundColor = 'var(--dark)';
    openBtn.addEventListener('click', () => {
        window.open(phaseData.phaseUrl, '_blank');
    });
    container.appendChild(openBtn);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'auth-btn reset-btn';
    resetBtn.textContent = 'Reset Sandbox';

    // reset sandbox with double-click protection
    resetBtn.addEventListener('click', async () => {
        const confirmed = await showConfirm(
            'Reset Sandbox?',
            'This will regenerate your environment and flag. Your old flag will no longer work. Are you sure?',
            'Reset',
            'Cancel'
        );
        if (!confirmed) return;
        setBtnLoading(resetBtn, true, 'Reset Sandbox');
        sandboxOverlay.style.display = 'flex';
        try {
            const result = await callFunction(`${phaseNum}-start-phase`, { phase: phaseNum, reset: true });
            if (result.ok) {
                showToast('Sandbox reset. New flag generated.', 'success');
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

// shows start button for phases not yet begun, with double-click protection
function renderReadyState(container, phaseData, phaseNum, sandboxOverlay) {
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'auth-btn';
    startBtn.textContent = 'Start Phase';
    startBtn.id = 'startPhaseBtn';

    startBtn.addEventListener('click', async () => {
        setBtnLoading(startBtn, true, 'Start Phase');
        sandboxOverlay.style.display = 'flex';
        try {
            const result = await callFunction(`${phaseNum}-start-phase`, { phase: phaseNum });
            if (result.ok) {
                window.open(phaseData.phaseUrl, '_blank');
                setTimeout(() => window.location.reload(), 500);
            } else {
                showToast(result.message || 'Failed to start phase.', 'error');
                sandboxOverlay.style.display = 'none';
                setBtnLoading(startBtn, false, 'Start Phase');
            }
        } catch {
            showToast('Failed to start phase. Try again.', 'error');
            sandboxOverlay.style.display = 'none';
            setBtnLoading(startBtn, false, 'Start Phase');
        }
    });
    container.appendChild(startBtn);
}
