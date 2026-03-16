// phase card buttons - shows locked/unlocked/started/done based on progress
import { account, callFunction } from './appwrite.js';
import { getTestingPhaseLabel, isTestingPhaseEnabled } from './testing-config.js';

const PHASE_COUNT = 4;

const PHASE_URLS = {
    1: '/phases/phase-briefing.html?phase=1',
    2: '/phases/phase-briefing.html?phase=2',
    3: '/phases/phase-briefing.html?phase=3',
    4: '/phases/phase-briefing.html?phase=4'
};

const lockSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round"
    style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
</svg>`;

const checkSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
    stroke-linecap="round" stroke-linejoin="round"
    style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
</svg>`;

const arrowSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
    stroke-linecap="round" stroke-linejoin="round"
    style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
    <path d="m22 2-7 20-4-9-9-4Z"></path>
    <path d="M22 2 11 13"></path>
</svg>`;

// grabs the action button for a given phase number
function getCardButton(phaseNum) {
    return document.querySelector(`.phase-card[data-phase="${phaseNum}"] .card-action`);
}

// sets the button label, icon, and link based on status
function updateCardButton(btn, status, phaseNum) {
    if (!btn) return;

    btn.classList.remove('locked-btn', 'done-btn', 'start-btn', 'continue-btn');

    switch (status) {
        case 'testing_hold':
            btn.innerHTML = `${lockSvg} ${getTestingPhaseLabel(phaseNum)}`;
            btn.classList.add('locked-btn');
            btn.href = 'javascript:void(0)';
            btn.style.cursor = 'not-allowed';
            break;
        case 'completed':
            btn.innerHTML = `${checkSvg} Done`;
            btn.classList.add('done-btn');
            btn.href = PHASE_URLS[phaseNum];
            btn.style.cursor = 'pointer';
            break;
        case 'started':
            btn.innerHTML = `${arrowSvg} Continue`;
            btn.classList.add('continue-btn');
            btn.href = PHASE_URLS[phaseNum];
            btn.style.cursor = 'pointer';
            break;
        case 'unlocked':
            btn.innerHTML = `${arrowSvg} Start`;
            btn.classList.add('start-btn');
            btn.href = PHASE_URLS[phaseNum];
            btn.style.cursor = 'pointer';
            break;
        default:
            btn.innerHTML = `${lockSvg} Locked`;
            btn.classList.add('locked-btn');
            btn.href = 'javascript:void(0)';
            break;
    }
}

// figures out if a phase is locked, unlocked, started, or done
function resolvePhaseStatus(progress, phaseNum) {
    if (!isTestingPhaseEnabled(phaseNum)) {
        return 'testing_hold';
    }

    const statusField = `phase_${phaseNum}_status`;
    const phaseStatus = progress[statusField] || 'locked';

    if (phaseStatus === 'completed' || phaseStatus === 'started') {
        return phaseStatus;
    }

    if (phaseNum === 1 && phaseStatus === 'locked') {
        return 'unlocked';
    }

    if (phaseNum > 1) {
        const prevStatus = progress[`phase_${phaseNum - 1}_status`] || 'locked';
        if (prevStatus === 'completed') return 'unlocked';
    }

    return 'locked';
}

// loads user progress and updates all phase card buttons
export async function initPhaseCards() {
    import('./utils.js').then(({ getSpinnerSvg }) => {
        for (let i = 1; i <= PHASE_COUNT; i++) {
            const btn = getCardButton(i);
            if (btn) {
                btn.innerHTML = `${getSpinnerSvg(18, false)} Loading...`;
                btn.classList.add('locked-btn');
                btn.style.cursor = 'wait';
            }
        }
    });

    try {
        await account.get();
    } catch {
        for (let i = 1; i <= PHASE_COUNT; i++) {
            const btn = getCardButton(i);
            updateCardButton(btn, 'locked', i);
        }
        const btn1 = getCardButton(1);
        updateCardButton(btn1, 'unlocked', 1);
        return;
    }

    try {
        const progress = await callFunction('check-progress');
        if (!progress.ok) return;

        for (let i = 1; i <= PHASE_COUNT; i++) {
            const btn = getCardButton(i);
            const status = resolvePhaseStatus(progress, i);
            updateCardButton(btn, status, i);
        }
    } catch {
    }
}
