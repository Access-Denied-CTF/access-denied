// shared competition schedule and publishing rules

export const COMPETITION_STATUS = {
    title: 'Competition started on March 22.',
    summary: 'Phase 1 and Phase 2 are open now. The public workshop goes live on April 6.',
    windowLabel: 'March 22 to April 5, 2026'
};

export const TIMELINE_ITEMS = [
    {
        dateLabel: 'Mar 22',
        title: 'Phase 1 + 2 open',
        description: '',
        tone: 'live'
    },
    {
        dateLabel: 'Mar 28',
        title: 'Phase 3 + 4 open',
        description: '',
        tone: 'upcoming'
    },
    {
        dateLabel: 'Apr 5',
        title: 'Competition ends',
        description: '',
        tone: 'neutral'
    },
    {
        dateLabel: 'Apr 6',
        title: 'Solutions + gifts',
        description: '',
        tone: 'workshop'
    }
];

export const PROJECT_REVIEW = {
    anchorId: 'projectReview',
    title: 'Submit a functional website project connected to a BaaS for review.',
    summary: 'March 22 to April 15, 2026',
    description: 'If it demonstrates excellence and strong security, it can win a .tech domain for 1 year.',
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
        cardReason: 'Starts on March 28, 2026.',
        unavailableMessage: 'Phase 3 is scheduled for March 28, 2026 and is not published on the site yet.',
        publicWalkthroughDate: 'April 6, 2026'
    },
    4: {
        isPublished: false,
        cardLabel: 'Opens Mar 28',
        cardReason: 'Starts on March 28, 2026.',
        unavailableMessage: 'Phase 4 is scheduled for March 28, 2026 and is not published on the site yet.',
        publicWalkthroughDate: 'April 6, 2026'
    }
};
