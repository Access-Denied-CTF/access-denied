import { isTestingPhaseEnabled } from '../../../src/js/testing-config.js';

// replaces the current page with a hold screen when the phase is outside testing
export function enforceTestingPhaseAccess(phaseNum) {
    if (isTestingPhaseEnabled(phaseNum)) {
        return true;
    }

    document.title = `Phase ${phaseNum} - Testing Hold`;
    document.body.innerHTML = `
        <main class="testing-hold-shell">
            <section class="testing-hold-card">
                <span class="testing-hold-card__pill">testing hold</span>
                <h1>Phase ${phaseNum} is outside the testing scope.</h1>
                <p>This branch keeps later competition content closed so testers can validate the web experience without exposing live challenge material.</p>
                <p>Use the active testing flow for phases 1 and 2 only.</p>
                <div class="testing-hold-card__actions">
                    <a class="testing-hold-card__link" href="/index.html">Back to home</a>
                    <a class="testing-hold-card__link alt" href="/phases/phase-briefing.html?phase=1">Open phase 1 briefing</a>
                </div>
            </section>
        </main>
    `;

    return false;
}
