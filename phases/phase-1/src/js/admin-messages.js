// static admin and message data for the raccoon forum
export const SERVER_NAME = 'Raccoon Forum';
export const SERVER_TAGLINE = 'A private community for developers, by developers.';

export const ADMINS = {
    'sys0': { username: 'System_Zero', avatar: 'SZ', role: 'Founder', color: '#f0b132' },
    'owl': { username: 'NightOwl', avatar: 'NO', role: 'Community Mgr', color: '#e0245e' },
    'cypher': { username: 'CypherPunk', avatar: 'CP', role: 'Security Ops', color: '#17bf63' }
};

export const MESSAGES = [
    {
        id: 'msg-001',
        author: 'sys0',
        content: `Initialization complete. Welcome to Raccoon Forum.

I architected this secure enclave to serve as a focused space for software engineers, systems architects, and technical operators. We deal in code, protocols, and raw data.

Standard Operating Procedures:
- Access is strictly gated. Verification of identity is absolute.
- Keep the signal clean. High-signal technical discussions only.
- #announcements is a read-only broadcast channel for infrastructure updates and community news.

End of line. Welcome to the grid.`,
        timestamp: '2020-01-15T09:30:00Z',
        pinned: true,
        category: 'announcement'
    },
    {
        id: 'msg-002',
        author: 'cypher',
        content: `Listen up. System_Zero asked me to lay down the law on security.

1. Profiles are verified manually. Keep your account details private.
2. We log metadata to prevent abuse, but we do not read private conversations.
3. Don't post executable payloads in the chat.
4. Keep the chatter encrypted, clean, and relevant.

Stay paranoid, stay safe.`,
        timestamp: '2020-01-22T14:15:00Z',
        pinned: true,
        category: 'rules'
    },
    {
        id: 'msg-003',
        author: 'owl',
        content: `yoooo 50 members already?! that's actually insane. when sys0 set this up i thought it'd just be a few of us geeking out over server configs.

quick stats drop:
- mostly js, python and go devs
- we have 4 literal cybersecurity wizards
- ppl from like 12 different timezones

thinking about running some cool events or hackathons soon? lmk what u guys think. vibes are immaculate rn, keep it up!!`,
        timestamp: '2020-02-10T18:45:00Z',
        pinned: false,
        category: 'milestone'
    },
    {
        id: 'msg-004',
        author: 'sys0',
        content: `Attention personnel,

Scheduled maintenance node migration initiates this weekend (Feb 22-23). We are transitioning away from our monolithic bare-metal deployment to a managed application stack.

This infrastructure pivot will improve latency and fault tolerance.
All member profiles and authentication state vectors will be migrated seamlessly. No action is required on your part. Expect brief localized outages.`,
        timestamp: '2020-02-20T11:00:00Z',
        pinned: false,
        category: 'maintenance'
    },
    {
        id: 'msg-005',
        author: 'sys0',
        content: `Migration sequence completed successfully. DNS routing has stabilized on the new managed endpoints.

To the developers in the room: the new permission rulesets are in place, profile records were revalidated, and member-facing access should remain unchanged.`,
        timestamp: '2020-02-24T20:30:00Z',
        pinned: false,
        category: 'update'
    },
    {
        id: 'msg-006',
        author: 'owl',
        content: `ok random question for everybody:

where do you see the dev world in 2026? will ai literally code everything for us? will we still be fighting over vim vs nano? will someone finally invent a printer that just works on the first try?

made a quick anonymous tally form to collect your wildest predictions. gonna compile the answers next week, should be hilarious to read in a few years: https://tally.so/r/NpAaWQ`,
        timestamp: '2020-03-05T16:20:00Z',
        pinned: false,
        category: 'fun'
    },
    {
        id: 'msg-007',
        author: 'sys0',
        content: `Status report: We have surpassed 127 verified profiles. Organic growth parameters are nominal and satisfactory.

Upcoming feature deployments:
- Expanded profile metadata
- GitHub API integration for repository mirroring
- Decentralized project showcase module

Reminder: 7 accounts currently have incomplete verification vectors. Resolve your profile notice in the account portal before next week.`,
        timestamp: '2020-04-12T10:00:00Z',
        pinned: false,
        category: 'update'
    },
    {
        id: 'msg-008',
        author: 'cypher',
        content: `Addressing the recent chatter about data storage. Let's get one thing straight, I don't trust the cloud either, but the stack is locked down.

- Hashes are salted and tokens stay encrypted under strict transport layers.
- Credential records are protected at rest with layered access controls.
- Logs rotate every 7 days and move into a private archive.
- Third-party scripts are kept to a minimum.

If you notice an issue, report it directly to the admin team.`,
        timestamp: '2020-05-18T13:45:00Z',
        pinned: false,
        category: 'security'
    },
    {
        id: 'msg-009',
        author: 'owl',
        content: `HELLOOOO DEVS
first official Raccoon Community coding challenge drops next week!

goal: build a web app to solve a problem you physically hate doing manually.
rules: gotta be deployed. gotta work.
prize: ultimate bragging rights and a legendary badge on your profile

i'll open the submission channel soon. get those keyboards ready!`,
        timestamp: '2020-05-25T09:15:00Z',
        pinned: false,
        category: 'event'
    },
    {
        id: 'msg-010',
        author: 'owl',
        content: `150 members!!!

just wanna say a quick thank you to everyone being so chill and helpful in the general channels. some of the debugging sessions going on late at night have been absolutely amazing to watch. u guys rock.

keep spreading the word to fellow devs! our invite process is manual but always open for the right people.`,
        timestamp: '2020-07-03T19:00:00Z',
        pinned: false,
        category: 'milestone'
    },
    {
        id: 'msg-011',
        author: 'sys0',
        content: `Year-End Substation Review.

Telemetry snapshot for 2020:
- Node count: 0 -> 198
- Data packets (messages): 2,400+
- Deployed projects analyzed: 23
- Global footprint: 28 territories accessed
- Network integrity: 100%

Your performance has exceeded initial simulations. In 2021, I will deploy enhanced collaboration protocols and begin exposing selected open-source core modules for joint development.

System powering down for the cycle. Happy New Year.`,
        timestamp: '2020-12-28T15:30:00Z',
        pinned: false,
        category: 'milestone'
    }
];
