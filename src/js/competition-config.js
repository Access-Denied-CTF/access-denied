// shared competition schedule and publishing rules

export const COMPETITION_STATUS = {
    title: 'Competition started.',
    summary: 'Phase 1 is open now.',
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
    ctaUrl: 'https://access-denied.fillout.com/t/uudoL8p7Twus',
    miniPrompt: 'Project review track: open until April 15.'
};

export const SOLUTION_SHARE = {
    url: 'https://access-denied.fillout.com/t/jGaYHsVoesus',
    ctaLabel: 'Share Your Solution',
    note: 'You can also share it in the competition WhatsApp group.'
};

export const PHASE_PUBLICATION = {
    1: {
        isPublished: true,
        publicWalkthroughDate: 'Soon'
    },
    2: {
        isPublished: true,
        publicWalkthroughDate: 'Soon'
    },
    3: {
        isPublished: false,
        cardLabel: 'Opens Soon',
        cardReason: 'Starts Soon',
        unavailableMessage: 'Phase 3 will start soon and is not published on the site yet.',
        publicWalkthroughDate: 'Not avaliable'
    },
    4: {
        isPublished: false,
        cardLabel: 'Opens Soon',
        cardReason: 'Starts Soon',
        unavailableMessage: 'Phase 4 will start soon and is not published on the site yet.',
        publicWalkthroughDate: 'Not avaliable'
    }
};
