export const SERVER_NAME = 'ByteVault';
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
        content: `Initialization complete. Welcome to ByteVault.

I architected this secure enclave to serve as an uncompromising sanctuary for software engineers, systems architects, and technical operators. We deal in code, protocols, and raw data.

Standard Operating Procedures:
- Access is strictly gated. Verification of identity is absolute. If you are reading this, your telemetry cleared the firewall.
- Do not transmit unfiltered noise. Signal-to-noise ratio must remain exceptionally high. 
- #announcements is a read-only broadcast channel for crucial infrastructure updates.

End of line. Welcome to the grid.`,
        timestamp: '2020-01-15T09:30:00Z',
        pinned: true,
        category: 'announcement',
        reactions: [{ emoji: '🔥', count: 34 }, { emoji: '🛡️', count: 18 }, { emoji: '👋', count: 27 }]
    },
    {
        id: 'msg-002',
        author: 'cypher',
        content: `Listen up. System_Zero asked me to lay down the law on security. 

1. Your profiles are verified manually. I've personally vetted your packet traces before letting you in. DO NOT SHARE YOUR RECOVERY PHRASE. If it leaks, your identity is compromised, and I will purge your access instantly. No appeals, no exceptions.
2. We log metadata to prevent intrusion, but we don't snoop your DMs.
3. Don't post executable playloads in the chat. My sandboxing bots will catch it, and you will be dealt with.
4. Keep the chatter encrypted, clean, and relevant.

Stay paranoid, stay safe.`,
        timestamp: '2020-01-22T14:15:00Z',
        pinned: true,
        category: 'rules',
        reactions: [{ emoji: '💀', count: 22 }, { emoji: '🔒', count: 15 }, { emoji: '👀', count: 9 }]
    },
    {
        id: 'msg-003',
        author: 'owl',
        content: `yoooo 50 members already?! 🔥 that's actually insane. when sys0 set this up i thought it'd just be a few of us geeking out over server configs. 

quick stats drop:
- mostly js, python and go devs
- we have 4 literal cybersecurity wizards (beside cypher ofc lol)
- ppl from like 12 different timezones

thinking about running some cool events or hackathons soon? lmk what u guys think. vibes are immaculate rn, keep it up!! 🚀`,
        timestamp: '2020-02-10T18:45:00Z',
        pinned: false,
        category: 'milestone',
        reactions: [{ emoji: '🚀', count: 41 }, { emoji: '🎉', count: 33 }, { emoji: '💯', count: 12 }]
    },
    {
        id: 'msg-004',
        author: 'sys0',
        content: `Attention personnel,

Scheduled maintenance node migration initiates this weekend (Feb 22-23). We are transitioning away from our monolithic bare-metal deployment to a managed Backend-as-a-Service architecture—specifically, Appwrite.

This infrastructure pivot will significantly improve latency and fault tolerance.
All member profiles and authentication state vectors will be migrated seamlessly. No action is required on your part. Expect brief localized outages.`,
        timestamp: '2020-02-20T11:00:00Z',
        pinned: false,
        category: 'maintenance',
        reactions: [{ emoji: '👍', count: 14 }, { emoji: '⚙️', count: 8 }]
    },
    {
        id: 'msg-005',
        author: 'sys0',
        content: `Migration sequence completed successfully. DNS routing has stabilized on the new Appwrite endpoints.

To the developers in the room: The platform structures our permissions robustly. The backend instance is identified as 'access-denied-competition'. I have configured the rulesets meticulously to lock down member data. If you decide to probe the perimeter... ensure you leave no footprint.`,
        timestamp: '2020-02-24T20:30:00Z',
        pinned: false,
        category: 'update',
        reactions: [{ emoji: '🔥', count: 19 }, { emoji: '👀', count: 26 }, { emoji: '🤔', count: 7 }]
    },
    {
        id: 'msg-006',
        author: 'owl',
        content: `ok random question for everybody 🤔: 

where do you see the dev world in 2026? will AI literally code everything for us? will we still be fighting over vim vs nano? will someone finally invent a printer that just works on the first try?

made a quick anonymous tally form to collect your wildest predictions. gonna compile the answers next week, should be hilarious to read in a few years: https://tally.so/r/NpAaWQ`,
        timestamp: '2020-03-05T16:20:00Z',
        pinned: false,
        category: 'fun',
        reactions: [{ emoji: '🤖', count: 31 }, { emoji: '😂', count: 24 }, { emoji: '🔮', count: 16 }]
    },
    {
        id: 'msg-007',
        author: 'sys0',
        content: `Status report: We have surpassed 127 verified profiles. Organic growth parameters are nominal and satisfactory.

Upcoming feature deployments:
- Expanded profiling parameters and custom metadata schema
- GitHub API integration for repository mirroring
- Decentralized project showcase module

Reminder: 7 accounts currently have incomplete verification vectors. If you do not resolve this via your account portal, the system script will automatically terminate your session state next week. Compliance is mandatory.`,
        timestamp: '2020-04-12T10:00:00Z',
        pinned: false,
        category: 'update',
        reactions: [{ emoji: '👍', count: 11 }, { emoji: '⚠️', count: 5 }]
    },
    {
        id: 'msg-008',
        author: 'cypher',
        content: `Addressing the recent chatter about data storage. Let's get one thing straight, I don't trust the cloud either, but we've locked down the Appwrite instance.

- Hashes are salted, auth tokens are encrypted under strict transport layers.
- Your recovery phrase lives in the raw document node. My advice? Don't write it on a sticky note.
- Logs rotate every 7 days and are piped to a secure unindexed volume.
- No third-party analytics scripts running on this dom. Ever.

If you find a zero-day in our config, DM me immediately. You'll get a bounty and my respect. Exploit it, and I will find you.`,
        timestamp: '2020-05-18T13:45:00Z',
        pinned: false,
        category: 'security',
        reactions: [{ emoji: '🔐', count: 28 }, { emoji: '💀', count: 14 }, { emoji: '🫡', count: 9 }]
    },
    {
        id: 'msg-009',
        author: 'owl',
        content: `HELLOOOO DEVS 💻✨ 
first official ByteVault coding challenge drops next week! 

goal: build a web app to solve a problem you physically hate doing manually.
rules: gotta be deployed. gotta work. 
prize: ultimate bragging rights and a legendary badge on your profile 🏆

i'll open the submission channel soon. get those keyboards ready! ⌨️🔥`,
        timestamp: '2020-05-25T09:15:00Z',
        pinned: false,
        category: 'event',
        reactions: [{ emoji: '🏆', count: 37 }, { emoji: '⌨️', count: 20 }, { emoji: '🔥', count: 15 }]
    },
    {
        id: 'msg-010',
        author: 'owl',
        content: `150 members!!! 🎉🎉🎉

just wanna say a quick thank you to everyone being so chill and helpful in the general channels. some of the debugging sessions going on late at night have been absolutely amazing to watch. u guys rock.

keep spreading the word to fellow devs! our invite process is manual but always open for the right people.`,
        timestamp: '2020-07-03T19:00:00Z',
        pinned: false,
        category: 'milestone',
        reactions: [{ emoji: '🎉', count: 48 }, { emoji: '❤️', count: 35 }, { emoji: '🚀', count: 22 }]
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
- Network integrity: 100% (Zero bans required)

Your performance has exceeded initial simulations. In 2021, I will deploy enhanced synchronous collaboration protocols and begin exposing open-source core modules for joint development.

System powering down for the cycle. Happy New Year.`,
        timestamp: '2020-12-28T15:30:00Z',
        pinned: false,
        category: 'milestone',
        reactions: [{ emoji: '🎆', count: 52 }, { emoji: '❤️', count: 44 }, { emoji: '🥳', count: 38 }, { emoji: '🙏', count: 21 }]
    }
];
