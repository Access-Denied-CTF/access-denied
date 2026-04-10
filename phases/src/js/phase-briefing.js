// phase briefing page - shows phase details, handles access states, and manages actions
import { account, callFunction } from '../../../src/js/appwrite.js';
import { showToast } from '../../../src/js/toast.js';
import { setBtnLoading, escapeHtml } from '../../../src/js/utils.js';
import { showConfirm } from '../../../src/js/modal.js';
import { PHASE_PUBLICATION, SOLUTION_SHARE } from '../../../src/js/competition-config.js';
import { PHASES } from './phase-data.js';

class PhaseBriefingPage {
    constructor() {
        const params = new URLSearchParams(window.location.search);

        this.phaseNum = Number.parseInt(params.get('phase'), 10);
        this.phaseData = PHASES[this.phaseNum];
        this.publication = PHASE_PUBLICATION[this.phaseNum] || { isPublished: true, publicWalkthroughDate: 'Soon' };

        this.loader = document.getElementById('pageLoader');
        this.content = document.getElementById('briefingContent');
        this.actions = document.getElementById('phaseActions');
        this.supportInfo = document.getElementById('phaseSupportInfo');
        this.sandboxOverlay = document.getElementById('sandboxOverlay');
        this.settingCard = document.getElementById('phaseSetting');
    }

    // runs the page flow for the selected phase
    async init() {
        if (!this.phaseData) {
            this.showErrorAndRedirect('Invalid phase.', '../index.html');
            return;
        }

        this.renderPhaseInfo();

        if (!this.publication.isPublished) {
            this.renderScheduledState();
            this.showContent();
            return;
        }

        try {
            await account.get();
        } catch {
            this.showErrorAndRedirect('You need to log in first.', '../login.html');
            return;
        }

        let phaseInfo;
        try {
            phaseInfo = await this.loadPhaseInfo();
        } catch {
            this.showErrorAndRedirect('Failed to load phase info.', '../index.html', 1500);
            return;
        }

        if (!phaseInfo.ok) {
            this.showErrorAndRedirect(phaseInfo.message || 'You cannot access this phase yet.', '../index.html', 1500);
            return;
        }

        this.renderActions(phaseInfo);
        this.showContent();
    }

    // loads phase state from the right source for the current phase
    async loadPhaseInfo() {
        if (this.phaseNum === 1) {
            return callFunction('1-get-phase-info', { phase: 1 });
        }

        const progress = await callFunction('check-progress');
        if (!progress.ok) {
            return { ok: false, message: 'Failed to load your progress.' };
        }

        const statusKey = `phase_${this.phaseNum}_status`;
        const currentStatus = progress[statusKey] || 'locked';

        if (this.phaseNum > 1) {
            const previousStatus = progress[`phase_${this.phaseNum - 1}_status`] || 'locked';
            if (currentStatus === 'locked' && previousStatus !== 'completed') {
                return {
                    ok: false,
                    status: 'locked',
                    message: `You need to complete Phase ${this.phaseNum - 1} first.`
                };
            }
        }

        return {
            ok: true,
            status: currentStatus
        };
    }

    // fills the static page details for the current phase
    renderPhaseInfo() {
        document.getElementById('phaseNum').textContent = `PHASE ${this.phaseData.num}`;
        document.getElementById('phaseTitle').textContent = this.phaseData.title;
        document.getElementById('phaseTagline').textContent = this.phaseData.tagline;
        document.getElementById('phaseDesc').innerHTML = this.phaseData.description;
        document.getElementById('phaseLayers').textContent = this.phaseData.layers;
        document.getElementById('phaseReward').textContent = this.phaseData.reward;
        document.getElementById('phaseMascot').src = this.phaseData.mascotPath;
        document.title = `Phase ${this.phaseData.num}: ${this.phaseData.title} - Access Denied? CTF`;

        if (this.settingCard && this.phaseData.setting) {
            this.settingCard.style.display = '';
            this.settingCard.innerHTML = `<h3>Setting</h3><p>${escapeHtml(this.phaseData.setting)}</p>`;
        }

        this.renderPublicInfo();
        this.renderMissionPreview();
    }

    // renders the public walkthrough and solution share info
    renderPublicInfo() {
        if (!this.supportInfo || document.getElementById('phasePublicInfo')) return;

        const publicCard = document.createElement('div');
        publicCard.className = 'phase-public-card';
        publicCard.id = 'phasePublicInfo';
        publicCard.innerHTML = `
            <div class="phase-public-copy">
                <span class="phase-public-label">public walkthrough</span>
                <p><strong>${escapeHtml(this.publication.publicWalkthroughDate)}</strong> public explanation goes live. Share your own write-up with us before then.</p>
                <span class="phase-public-note">${escapeHtml(SOLUTION_SHARE.note)}</span>
            </div>
            <a href="${SOLUTION_SHARE.url}" target="_blank" rel="noopener noreferrer" class="briefing-link-btn">${escapeHtml(SOLUTION_SHARE.ctaLabel)}</a>
        `;

        this.supportInfo.appendChild(publicCard);
    }

    // renders the teaser mission before the phase starts
    renderMissionPreview() {
        if (document.getElementById('missionPreview') || !this.settingCard) return;

        const card = document.createElement('div');
        card.className = 'phase-mission-card';
        card.id = 'missionPreview';

        let html = '<h3>Your Mission</h3>';

        if (this.phaseNum === 1) {
            html += `<p>Find a specific member's <strong>recovery phrase</strong>. The exact member will be revealed once you start the phase.</p>`;
        } else if (this.phaseNum === 2) {
            html += `<p>Access the <strong>SuperAdmin dashboard</strong> of the Correctora AI employee portal and extract the <strong>AI Provider API Key</strong>.</p>`;
        } else if (this.phaseNum === 3) {
            html += `<p>Purchase <strong>8 kg of fish from 8 different species</strong> at Phantom Reef while your balance can only cover a single kilogram.</p>`;
        } else if (this.phaseNum === 4) {
            html += `<p>Phase 4 stays hidden for now. Once it is published, this page will show the full objective and access steps.</p>`;
        }

        card.innerHTML = html;
        this.settingCard.after(card);
    }

    // renders the temporary not-yet-published state for phases 3 and 4
    renderScheduledState() {
        this.actions.innerHTML = '';

        const scheduledCard = document.createElement('div');
        scheduledCard.className = 'phase-scheduled-card';
        scheduledCard.innerHTML = `
            <span class="phase-scheduled-label">scheduled</span>
            <h3>${escapeHtml(this.publication.cardLabel || 'Coming soon')}</h3>
            <p>${escapeHtml(this.publication.unavailableMessage)}</p>
            <p>${escapeHtml(this.getPublishedPhasesHint())} This page will turn live once the phase is published on the site.</p>
            <a href="../index.html#projectReview" class="briefing-link-btn">See the project review track</a>
        `;

        this.actions.appendChild(scheduledCard);
    }

    // builds a readable hint for currently published phases
    getPublishedPhasesHint() {
        const publishedPhaseNums = Object.entries(PHASE_PUBLICATION)
            .filter(([, publication]) => publication && publication.isPublished)
            .map(([phaseNum]) => Number.parseInt(phaseNum, 10))
            .sort((a, b) => a - b);

        if (publishedPhaseNums.length === 0) {
            return 'Finish the current published phases for now.';
        }

        if (publishedPhaseNums.length === 1) {
            return `Finish Phase ${publishedPhaseNums[0]} for now.`;
        }

        const phaseLabels = publishedPhaseNums.map(num => `Phase ${num}`);
        const last = phaseLabels.pop();
        return `Finish ${phaseLabels.join(', ')} and ${last} for now.`;
    }

    // chooses the correct action state for published phases
    renderActions(phaseInfo) {
        this.actions.innerHTML = '';

        if (phaseInfo.status === 'completed') {
            this.renderCompletedState();
            return;
        }

        if (phaseInfo.status === 'started') {
            this.renderStartedState(phaseInfo);
            return;
        }

        this.renderReadyState();
    }

    // shows reward details after completion
    renderCompletedState() {
        this.removeMissionPreview();

        const rewardCard = document.createElement('div');
        rewardCard.className = 'reward-card';

        let rewardHtml = '<h3>Phase Complete!</h3>';

        if (this.phaseNum === 2) {
            rewardHtml += `<p style="font-size:0.9rem;opacity:0.85;margin-bottom:0.5rem;">We will send your prize details to your email as soon as possible. Stay tuned.</p>`;
        } else if (this.phaseNum === 3) {
            rewardHtml += `<p style="font-size:0.9rem;opacity:0.85;margin-bottom:0.5rem;">You completed the store objective. A prize claim link has been sent to your email. Check your inbox and spam for instructions.</p>`;
            rewardHtml += `<p style="font-size:0.8rem;opacity:0.6;margin-bottom:0.5rem;">If you did not receive the email, contact <a href="mailto:access@mail.denied.online" style="color:var(--abyss-text-secondary, #c4b9a8);">access@mail.denied.online</a></p>`;
        }

        if (this.phaseData.rewardLinks && this.phaseData.rewardLinks.length > 0) {
            this.phaseData.rewardLinks.forEach(link => {
                rewardHtml += `<p><a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a></p>`;
                if (link.note) {
                    rewardHtml += `<p style="font-size:0.9rem;opacity:0.8;">${escapeHtml(link.note)}</p>`;
                }
            });
        }

        if (this.phaseData.rewardNote) {
            rewardHtml += `<p style="margin-top:1rem;font-size:0.95rem;">${escapeHtml(this.phaseData.rewardNote)}</p>`;
        }

        rewardCard.innerHTML = rewardHtml;
        this.actions.appendChild(rewardCard);
    }

    // shows the active mission and verification controls
    renderStartedState(phaseInfo) {
        this.removeMissionPreview();

        const missionCard = document.createElement('div');
        missionCard.className = 'phase-mission-card';
        missionCard.innerHTML = this.buildStartedMissionHtml(phaseInfo);
        this.actions.appendChild(missionCard);

        if (this.phaseNum === 3) {
            this.actions.appendChild(this.createVerifyCompletionButton());
        } else {
            this.actions.appendChild(this.createFlagInputRow());
        }

        if (this.phaseData.phaseUrl) {
            this.actions.appendChild(this.createOpenButton());
        }

        this.actions.appendChild(this.createResetButton());
    }

    // shows the button for a phase that is ready to start
    renderReadyState() {
        const startBtn = document.createElement('button');
        startBtn.type = 'button';
        startBtn.className = 'auth-btn';
        startBtn.textContent = 'Start Phase';
        startBtn.id = 'startPhaseBtn';

        startBtn.addEventListener('click', async () => {
            setBtnLoading(startBtn, true, 'Start Phase');
            this.sandboxOverlay.style.display = 'flex';

            try {
                const result = await callFunction(`${this.phaseNum}-start-phase`, { phase: this.phaseNum });
                if (result.ok) {
                    setTimeout(() => window.location.reload(), 500);
                    return;
                }

                showToast(result.message || 'Failed to start phase.', 'error');
            } catch {
                showToast('Failed to start phase. Try again.', 'error');
            }

            this.sandboxOverlay.style.display = 'none';
            setBtnLoading(startBtn, false, 'Start Phase');
        });

        this.actions.appendChild(startBtn);
    }

    // builds the mission card text for active phases
    buildStartedMissionHtml(phaseInfo) {
        let missionHtml = '<h3>Your Mission</h3>';

        if (this.phaseNum === 1 && phaseInfo.targetUsername) {
            missionHtml += `<p>Find the <strong>recovery phrase</strong> of the member with username: <strong>${escapeHtml(phaseInfo.targetUsername)}</strong>.</p>`;
        } else if (this.phaseNum === 2) {
            missionHtml += `<p>Access the <strong>SuperAdmin dashboard</strong> of the Correctora AI employee portal and extract the <strong>AI Provider API Key</strong>.</p>`;
        } else if (this.phaseNum === 3) {
            missionHtml += `<p>Purchase <strong>8 kg of fish from 8 different species</strong> at Phantom Reef. Your balance can only cover a single kilogram, so you need to break the logic safely.</p>`;
        }

        missionHtml += `<p style="margin-top:0.8rem;font-size:0.95rem;color:var(--grey);">${this.phaseNum === 3 ? 'Click "Verify Completion" when you finish the objective.' : 'Enter the flag below when you find it. You can also open the phase in a new tab.'}</p>`;
        return missionHtml;
    }

    // creates the flag input row for phases 1 and 2
    createFlagInputRow() {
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

        verifyBtn.addEventListener('click', async () => {
            const flag = flagInput.value.trim();
            if (!flag) {
                showToast('Enter the flag first.', 'error');
                return;
            }

            setBtnLoading(verifyBtn, true, 'Verify');

            try {
                const result = await callFunction(`${this.phaseNum}-verify-flag`, { phase: this.phaseNum, flag });
                if (result.ok && result.correct) {
                    showToast('Correct! Phase completed!', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                    return;
                }

                showToast(result.message || 'Incorrect flag. Try again.', 'error');
            } catch {
                showToast('Verification failed. Try again.', 'error');
            }

            setBtnLoading(verifyBtn, false, 'Verify');
        });

        flagInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') verifyBtn.click();
        });

        flagRow.appendChild(flagInput);
        flagRow.appendChild(verifyBtn);

        return flagRow;
    }

    // creates the completion button for phase 3
    createVerifyCompletionButton() {
        const verifyBtn = document.createElement('button');
        verifyBtn.type = 'button';
        verifyBtn.className = 'auth-btn';
        verifyBtn.textContent = 'Verify Completion';

        verifyBtn.addEventListener('click', async () => {
            setBtnLoading(verifyBtn, true, 'Verify Completion');

            try {
                const result = await callFunction('3-verify-flag', { phase: 3 });
                if (result.ok && result.correct) {
                    showToast('Correct! Phase completed!', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                    return;
                }

                showToast(result.message || 'Not enough progress yet. Keep going.', 'error');
            } catch {
                showToast('Verification failed. Try again.', 'error');
            }

            setBtnLoading(verifyBtn, false, 'Verify Completion');
        });

        return verifyBtn;
    }

    // creates the button that opens the live phase in a new tab
    createOpenButton() {
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'auth-btn';
        openBtn.textContent = 'Open Phase';
        openBtn.style.backgroundColor = 'var(--dark)';

        openBtn.addEventListener('click', () => {
            window.open(this.phaseData.phaseUrl, '_blank', 'noopener');
        });

        return openBtn;
    }

    // creates the sandbox reset button for active phases
    createResetButton() {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'auth-btn reset-btn';
        resetBtn.textContent = 'Reset Sandbox';

        resetBtn.addEventListener('click', async () => {
            const confirmed = await showConfirm(
                'Reset Sandbox?',
                'This will regenerate your environment and flag. Your old flag will no longer work. Are you sure?',
                'Reset',
                'Cancel'
            );

            if (!confirmed) return;

            setBtnLoading(resetBtn, true, 'Reset Sandbox');
            this.sandboxOverlay.style.display = 'flex';

            try {
                const result = await callFunction(`${this.phaseNum}-start-phase`, { phase: this.phaseNum, reset: true });
                if (result.ok) {
                    showToast('Sandbox reset. New flag generated.', 'success');
                    setTimeout(() => window.location.reload(), 1000);
                    return;
                }

                showToast(result.message || 'Reset failed.', 'error');
            } catch {
                showToast('Reset failed. Try again.', 'error');
            }

            this.sandboxOverlay.style.display = 'none';
            setBtnLoading(resetBtn, false, 'Reset Sandbox');
        });

        return resetBtn;
    }

    // removes the teaser mission card once a richer state is rendered
    removeMissionPreview() {
        const preview = document.getElementById('missionPreview');
        if (preview) preview.remove();
    }

    // reveals the loaded content and hides the spinner
    showContent() {
        if (this.loader) this.loader.style.display = 'none';
        if (this.content) this.content.style.display = '';
    }

    // shows a toast and redirects after a short delay
    showErrorAndRedirect(message, target, delay = 1000) {
        showToast(message, 'error');
        setTimeout(() => {
            window.location.href = target;
        }, delay);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const page = new PhaseBriefingPage();
    await page.init();
});
