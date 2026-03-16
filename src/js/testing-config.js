export const TESTING_PHASE_SCOPE = Object.freeze({
    activePhases: Object.freeze([1, 2]),
    summary: 'testing scope: this testing branch is limited to phases 1 and 2. sensitive challenge data, verification targets, desktop artifacts, and later competition content stay hidden here by design.'
});

// returns true when a phase is inside the testing scope
export function isTestingPhaseEnabled(phaseNum) {
    return TESTING_PHASE_SCOPE.activePhases.includes(phaseNum);
}

// returns the card label for the current testing state
export function getTestingPhaseLabel(phaseNum) {
    return isTestingPhaseEnabled(phaseNum) ? 'Open Testing' : 'Testing Hold';
}
