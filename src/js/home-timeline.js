// renders the public competition timeline on the home page
import { escapeHtml } from './utils.js';
import { COMPETITION_STATUS, PROJECT_REVIEW, TIMELINE_ITEMS } from './competition-config.js';

class CompetitionTimeline {
    constructor(root, projectRoot) {
        this.root = root;
        this.projectRoot = projectRoot;
    }

    // builds the home timeline and the project prompt
    render() {
        if (this.root) {
            this.root.innerHTML = `
                <div class="timeline-shell">
                    <div class="timeline-summary">
                        <div class="timeline-summary-copy">
                            <span class="timeline-label">competition timeline</span>
                            <p><strong>${escapeHtml(COMPETITION_STATUS.title)}</strong> ${escapeHtml(COMPETITION_STATUS.summary)}</p>
                        </div>
                        <span class="timeline-window">${escapeHtml(COMPETITION_STATUS.windowLabel)}</span>
                    </div>

                    <div class="timeline-track">
                        ${TIMELINE_ITEMS.map(item => this.renderItem(item)).join('')}
                    </div>
                </div>
            `;
        }

        if (this.projectRoot) {
            this.projectRoot.innerHTML = `
                <a class="timeline-sub-event" href="#${PROJECT_REVIEW.anchorId}">
                    <span class="timeline-sub-event-label">sub-event</span>
                    <strong>${escapeHtml(PROJECT_REVIEW.title)}</strong>
                    <span>${escapeHtml(PROJECT_REVIEW.miniPrompt)}</span>
                </a>
            `;
        }
    }

    // renders one schedule stop
    renderItem(item) {
        return `
            <article class="timeline-item tone-${escapeHtml(item.tone)}">
                <span class="timeline-item-marker" aria-hidden="true"></span>
                <span class="timeline-date">${escapeHtml(item.dateLabel)}</span>
                <h4>${escapeHtml(item.title)}</h4>
                ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
            </article>
        `;
    }
}

// mounts the timeline if the target exists
export function initCompetitionTimeline() {
    const root = document.getElementById('competitionTimeline');
    const projectRoot = document.getElementById('phaseSubEvent');
    if (!root && !projectRoot) return;

    const timeline = new CompetitionTimeline(root, projectRoot);
    timeline.render();
}
