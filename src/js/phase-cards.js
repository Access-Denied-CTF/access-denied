// phase card buttons - shows live, locked, or scheduled states on the home page
import { account, callFunction } from './appwrite.js';
import { getSpinnerSvg } from './utils.js';
import { PHASE_PUBLICATION } from './competition-config.js';

const PHASE_COUNT = 4;

const PHASE_URLS = {
    1: '/phases/phase-briefing.html?phase=1',
    2: '/phases/phase-briefing.html?phase=2',
    3: '/phases/phase-briefing.html?phase=3',
    4: '/phases/phase-briefing.html?phase=4'
};

const ICONS = {
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round"
        style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"
        style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>`,
    arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"
        style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
        <path d="m22 2-7 20-4-9-9-4Z"></path>
        <path d="M22 2 11 13"></path>
    </svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"
        stroke-linecap="round" stroke-linejoin="round"
        style="width:1em;height:1em;margin-right:0.3em;margin-bottom:-0.1em;">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M12 7v5l3 2"></path>
    </svg>`
};

class PhaseCardsController {
    constructor() {
        this.phaseCount = PHASE_COUNT;
    }

    // starts the button loading state and resolves card access
    async init() {
        this.setLoadingState();

        try {
            await account.get();
        } catch {
            this.renderGuestState();
            return;
        }

        try {
            const progress = await callFunction('check-progress');
            if (!progress.ok) {
                this.renderGuestState();
                return;
            }

            this.renderProgressState(progress);
        } catch {
            this.renderGuestState();
        }
    }

    // adds a spinner to each button while data loads
    setLoadingState() {
        for (let i = 1; i <= this.phaseCount; i++) {
            const button = this.getCardButton(i);
            if (!button) continue;

            button.innerHTML = `${getSpinnerSvg(18, false)} Loading...`;
            button.className = 'card-action locked-btn';
            button.style.cursor = 'wait';
            button.removeAttribute('data-lock-reason');
        }
    }

    // renders the default state for visitors
    renderGuestState() {
        for (let i = 1; i <= this.phaseCount; i++) {
            const button = this.getCardButton(i);
            const state = this.resolveState(null, i);
            this.applyState(button, state, i);
        }
    }

    // renders the state for authenticated users
    renderProgressState(progress) {
        for (let i = 1; i <= this.phaseCount; i++) {
            const button = this.getCardButton(i);
            const state = this.resolveState(progress, i);
            this.applyState(button, state, i);
        }
    }

    // returns the button element for one phase card
    getCardButton(phaseNum) {
        return document.querySelector(`.phase-card[data-phase="${phaseNum}"] .card-action`);
    }

    // maps progress and publish rules into a single ui state
    resolveState(progress, phaseNum) {
        const publication = PHASE_PUBLICATION[phaseNum];

        if (publication && !publication.isPublished) {
            return {
                kind: 'scheduled',
                label: publication.cardLabel,
                reason: publication.cardReason
            };
        }

        const phaseStatus = progress ? (progress[`phase_${phaseNum}_status`] || 'locked') : 'locked';

        if (phaseStatus === 'completed') {
            return { kind: 'completed', label: 'Done' };
        }

        if (phaseStatus === 'started') {
            return { kind: 'started', label: 'Continue' };
        }

        if (phaseNum === 1) {
            return { kind: 'unlocked', label: 'Start' };
        }

        const previousStatus = progress ? (progress[`phase_${phaseNum - 1}_status`] || 'locked') : 'locked';
        if (previousStatus === 'completed') {
            return { kind: 'unlocked', label: 'Start' };
        }

        return {
            kind: 'locked',
            label: 'Locked',
            reason: 'Solve the previous phase first.'
        };
    }

    // updates a button with the resolved visual state
    applyState(button, state, phaseNum) {
        if (!button) return;

        button.classList.remove('locked-btn', 'done-btn', 'start-btn', 'continue-btn', 'scheduled-btn');
        button.removeAttribute('data-lock-reason');

        switch (state.kind) {
            case 'completed':
                button.innerHTML = `${ICONS.check} ${state.label}`;
                button.classList.add('done-btn');
                button.href = PHASE_URLS[phaseNum];
                button.style.cursor = 'pointer';
                break;
            case 'started':
                button.innerHTML = `${ICONS.arrow} ${state.label}`;
                button.classList.add('continue-btn');
                button.href = PHASE_URLS[phaseNum];
                button.style.cursor = 'pointer';
                break;
            case 'unlocked':
                button.innerHTML = `${ICONS.arrow} ${state.label}`;
                button.classList.add('start-btn');
                button.href = PHASE_URLS[phaseNum];
                button.style.cursor = 'pointer';
                break;
            case 'scheduled':
                button.innerHTML = `${ICONS.clock} ${state.label}`;
                button.classList.add('locked-btn', 'scheduled-btn');
                button.href = 'javascript:void(0)';
                button.style.cursor = 'not-allowed';
                button.dataset.lockReason = state.reason;
                break;
            default:
                button.innerHTML = `${ICONS.lock} ${state.label}`;
                button.classList.add('locked-btn');
                button.href = 'javascript:void(0)';
                button.style.cursor = 'not-allowed';
                button.dataset.lockReason = state.reason;
                break;
        }
    }
}

// keeps the old api for the inline boot script
export async function initPhaseCards() {
    const controller = new PhaseCardsController();
    await controller.init();
}
