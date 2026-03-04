const TOUR_DONE_KEY = 'bv_tour_completed';

const TOUR_STEPS = [
    {
        target: '#sidebar',
        title: 'Server Navigation',
        text: 'This is the server sidebar. You can see the available channels here. Both channels are locked to regular members though.'
    },
    {
        target: '#messagesContainer',
        title: 'Announcements Feed',
        text: 'This is where the server admin posts announcements. Read through them carefully, some contain useful context about how this community works.'
    },
    {
        target: '#membersPanel',
        title: 'Members Panel',
        text: 'You can see how many members are in this community, but the member list itself is not visible from here.'
    },
    {
        target: '#profileLink',
        title: 'Your Profile',
        text: 'Click here to view your account details. Your profile has been set up by the admin with all your verified information.'
    },
    {
        target: '#hintToggle',
        title: 'Hints Toggle',
        text: 'You can use this button anytime to show or hide the hint bar at the top, or restart this tour. Good luck!'
    }
];

let currentStep = 0;
let overlayEl = null;
let spotlightEl = null;
let tooltipEl = null;

export function initTour() {
    const toggleBtn = document.getElementById('hintToggle');

    if (localStorage.getItem(TOUR_DONE_KEY) !== 'true') {
        setTimeout(() => startTour(), 800);
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('dblclick', () => {
            startTour();
        });
    }
}

function startTour() {
    currentStep = 0;
    createOverlay();
    showStep(currentStep);
}

function createOverlay() {
    cleanup();

    overlayEl = document.createElement('div');
    overlayEl.className = 'tour-overlay';
    document.body.appendChild(overlayEl);

    spotlightEl = document.createElement('div');
    spotlightEl.className = 'tour-spotlight';
    document.body.appendChild(spotlightEl);

    tooltipEl = document.createElement('div');
    tooltipEl.className = 'tour-tooltip';
    document.body.appendChild(tooltipEl);
}

function showStep(index) {
    const step = TOUR_STEPS[index];
    if (!step) {
        endTour();
        return;
    }

    const target = document.querySelector(step.target);
    if (!target) {
        currentStep++;
        showStep(currentStep);
        return;
    }

    const rect = target.getBoundingClientRect();
    const padding = 6;
    spotlightEl.style.top = `${rect.top - padding}px`;
    spotlightEl.style.left = `${rect.left - padding}px`;
    spotlightEl.style.width = `${rect.width + padding * 2}px`;
    spotlightEl.style.height = `${rect.height + padding * 2}px`;

    const isLast = index === TOUR_STEPS.length - 1;
    tooltipEl.innerHTML = `
        <div class="tour-tooltip-title">${step.title}</div>
        <div class="tour-tooltip-text">${step.text}</div>
        <div class="tour-tooltip-actions">
            <span class="tour-tooltip-step">${index + 1} / ${TOUR_STEPS.length}</span>
            <div class="tour-tooltip-btns">
                <button class="tour-btn tour-btn-skip" id="tourSkip">Skip</button>
                <button class="tour-btn ${isLast ? 'tour-btn-done' : 'tour-btn-next'}" id="tourNext">
                    ${isLast ? 'Done' : 'Next'}
                </button>
            </div>
        </div>
    `;

    positionTooltip(rect);

    document.getElementById('tourSkip').addEventListener('click', endTour);
    document.getElementById('tourNext').addEventListener('click', () => {
        currentStep++;
        showStep(currentStep);
    });
}

function positionTooltip(targetRect) {
    const tooltipRect = tooltipEl.getBoundingClientRect();
    const margin = 16;

    let top = targetRect.bottom + margin;
    let left = targetRect.left;

    if (top + tooltipRect.height > window.innerHeight) {
        top = targetRect.top - tooltipRect.height - margin;
    }

    if (left + tooltipRect.width > window.innerWidth) {
        left = window.innerWidth - tooltipRect.width - margin;
    }

    if (left < margin) left = margin;
    if (top < margin) top = margin;

    tooltipEl.style.top = `${top}px`;
    tooltipEl.style.left = `${left}px`;
}

function endTour() {
    localStorage.setItem(TOUR_DONE_KEY, 'true');
    cleanup();
}

function cleanup() {
    if (overlayEl) { overlayEl.remove(); overlayEl = null; }
    if (spotlightEl) { spotlightEl.remove(); spotlightEl = null; }
    if (tooltipEl) { tooltipEl.remove(); tooltipEl = null; }
}
