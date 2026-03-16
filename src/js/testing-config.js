export const TESTING_PHASE_SCOPE = Object.freeze({
    activePhases: Object.freeze([1, 2]),
    summary: 'testing branch focuses on phases 1 and 2 only. sensitive challenge data and later competition content stay hidden.'
});

// returns true when a phase is inside the qa scope
export function isTestingPhaseEnabled(phaseNum) {
    return TESTING_PHASE_SCOPE.activePhases.includes(phaseNum);
}

// returns the card label for the current qa scope state
export function getTestingPhaseLabel(phaseNum) {
    return isTestingPhaseEnabled(phaseNum) ? 'Open QA' : 'QA Hold';
}
