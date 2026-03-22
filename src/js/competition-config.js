// shared competition schedule and publishing rules

export const COMPETITION_STATUS = {
    title: 'Competition is live. Start with Phase 1 now.',
    summary: 'Phase 1 and Phase 2 are live from March 22, 2026. You can solve them until April 5, 2026 and still win their prizes.',
    windowLabel: 'March 22 to April 5, 2026',
    phaseOneStartLink: '/phases/phase-briefing.html?phase=1'
};

export const TIMELINE_ITEMS = [
    {
        dateLabel: 'Mar 22',
        title: 'Competition starts',
        description: 'Phase 1 and Phase 2 are live now. You can start with Phase 1 today.',
        tone: 'live'
    },
    {
        dateLabel: 'Mar 28',
        title: 'More phases unlock',
        description: 'Phase 3 and Phase 4 are scheduled to open. Public walkthroughs for Phase 1 and Phase 2 go live.',
        tone: 'upcoming'
    },
    {
        dateLabel: 'Apr 5',
        title: 'Competition closes',
        description: 'The main competition ends on April 5, 2026. Phase 3 and Phase 4 may be extended if needed.',
        tone: 'neutral'
    },
    {
        dateLabel: 'Apr 6',
        title: 'Solutions and gifts',
        description: 'Public walkthroughs for Phase 3 and Phase 4 go live. Gift distribution starts the same day.',
        tone: 'release'
    },
    {
        dateLabel: 'Apr 6',
        title: 'Public workshop',
        description: 'The site becomes a public workshop with solutions available for everyone online.',
        tone: 'workshop'
    }
];

export const PROJECT_REVIEW = {
    anchorId: 'projectReview',
    title: 'Submit a functional website project connected to a BaaS for review.',
    summary: 'This sub-event is live from March 22, 2026 to April 15, 2026.',
    description: 'Submit a functional website connected to a BaaS. We are looking for real features, clear architecture, and enterprise-grade security except for intentionally safe demo flaws.',
    dateLabel: 'March 22 to April 15, 2026',
    ctaLabel: 'Submit Project',
    ctaUrl: 'https://metrloom.fillout.com/t/m76skTiL4Uus',
    miniPrompt: 'Project review track: open until April 15.'
};

export const SOLUTION_SHARE = {
    url: 'https://metrloom.fillout.com/t/sExKaP9uXYus',
    ctaLabel: 'Share Your Solution',
    note: 'You can also share it in the competition WhatsApp group.'
};

export const PHASE_PUBLICATION = {
    1: {
        isPublished: true,
        publicWalkthroughDate: 'March 28, 2026'
    },
    2: {
        isPublished: true,
        publicWalkthroughDate: 'March 28, 2026'
    },
    3: {
        isPublished: false,
        cardLabel: 'Opens Mar 28',
        cardReason: 'Phase 3 is scheduled for March 28, 2026 and is not published on the site yet.',
        unavailableMessage: 'Phase 3 is scheduled for March 28, 2026 and is not published on the site yet.',
        publicWalkthroughDate: 'April 6, 2026'
    },
    4: {
        isPublished: false,
        cardLabel: 'Opens Mar 28',
        cardReason: 'Phase 4 is scheduled for March 28, 2026 and is not published on the site yet.',
        unavailableMessage: 'Phase 4 is scheduled for March 28, 2026 and is not published on the site yet.',
        publicWalkthroughDate: 'April 6, 2026'
    }
};
