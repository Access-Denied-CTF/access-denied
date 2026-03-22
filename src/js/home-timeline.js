// renders the public competition timeline on the home page
import { escapeHtml } from './utils.js';
import { COMPETITION_STATUS, PROJECT_REVIEW, TIMELINE_ITEMS } from './competition-config.js';

class CompetitionTimeline {
    constructor(root) {
        this.root = root;
    }

    // builds the whole timeline block
    render() {
        if (!this.root) return;

        this.root.innerHTML = `
            <div class="timeline-hero-card">
                <div class="timeline-hero-copy">
                    <span class="timeline-kicker">live now</span>
                    <h3>${escapeHtml(COMPETITION_STATUS.title)}</h3>
                    <p>${escapeHtml(COMPETITION_STATUS.summary)}</p>
                </div>
                <div class="timeline-hero-meta">
                    <span class="timeline-window-label">competition window</span>
                    <strong>${escapeHtml(COMPETITION_STATUS.windowLabel)}</strong>
                    <a class="timeline-primary-link" href="${COMPETITION_STATUS.phaseOneStartLink}">Start Phase 1</a>
                </div>
            </div>

            <div class="timeline-grid">
                ${TIMELINE_ITEMS.map(item => this.renderItem(item)).join('')}
            </div>

            <a class="timeline-sub-event" href="#${PROJECT_REVIEW.anchorId}">
                <span class="timeline-sub-event-label">sub-event</span>
                <strong>${escapeHtml(PROJECT_REVIEW.title)}</strong>
                <span>${escapeHtml(PROJECT_REVIEW.miniPrompt)}</span>
            </a>
        `;
    }

    // renders one schedule card
    renderItem(item) {
        return `
            <article class="timeline-card tone-${escapeHtml(item.tone)}">
                <span class="timeline-date">${escapeHtml(item.dateLabel)}</span>
                <h4>${escapeHtml(item.title)}</h4>
                <p>${escapeHtml(item.description)}</p>
            </article>
        `;
    }
}

// mounts the timeline if the target exists
export function initCompetitionTimeline() {
    const root = document.getElementById('competitionTimeline');
    if (!root) return;

    const timeline = new CompetitionTimeline(root);
    timeline.render();
}
