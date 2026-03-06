// populates the phase 1 community collection with 200 fake members
import { Client, Databases, ID } from 'node-appwrite';

const PHASE_ONE_DB = 'PhaseOne';
const COMMUNITY_COLLECTION = 'community-members';

const FIRST_NAMES = [
    'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn',
    'Cameron', 'Drew', 'Sage', 'Hayden', 'Parker', 'Reese', 'Dakota', 'Skyler',
    'Finley', 'Emerson', 'Rowan', 'Blake', 'Charlie', 'Jamie', 'Kai', 'River',
    'Phoenix', 'Eden', 'Lennox', 'Marlowe', 'Harper', 'Sawyer', 'Kendall', 'Lane',
    'Ellis', 'Remy', 'Milan', 'Atlas', 'Wren', 'Shiloh', 'Briar', 'Indigo',
    'Tatum', 'Harley', 'Oakley', 'Zion', 'Arden', 'Dallas', 'Sterling', 'Linden',
    'Sasha', 'Noel', 'Robin', 'Leslie', 'Francis', 'Marion', 'Lee', 'Kim',
    'Pat', 'Jan', 'Chris', 'Sam', 'Max', 'Lou', 'Val', 'Ray',
    'Ash', 'Brook', 'Dale', 'Gene', 'Lynn', 'Noor', 'Sol', 'Toni',
    'Marco', 'Elena', 'Yuki', 'Amir', 'Priya', 'Oscar', 'Mika', 'Ravi',
    'Sofia', 'Omar', 'Hana', 'Devi', 'Leon', 'Iris', 'Hugo', 'Vera',
    'Nadia', 'Idris', 'Luna', 'Cyrus', 'Maya', 'Felix', 'Zara', 'Dorian',
    'Ines', 'Tariq', 'Alina', 'Basil'
];

const LAST_NAMES = [
    'Chen', 'Brooks', 'Sullivan', 'Vasquez', 'Nakamura', 'Okafor', 'Petrov', 'Morrison',
    'Larsson', 'Fernandez', 'Huang', 'Kimura', 'Patel', 'O\'Brien', 'Torres', 'Muller',
    'Johansson', 'Reyes', 'Sharma', 'Wallace', 'Henderson', 'Malik', 'Novak', 'Costa',
    'Fischer', 'Okamoto', 'Andersen', 'Kapoor', 'Santos', 'Liu', 'Bergman', 'Ortiz',
    'Tanaka', 'Volkov', 'Kumar', 'Hansen', 'Ali', 'Flores', 'Weber', 'Park',
    'Schmidt', 'Nguyen', 'Moreno', 'Ross', 'Takahashi', 'Gupta', 'Eriksson', 'Cruz',
    'Becker', 'Yamamoto', 'Lund', 'Agarwal', 'Stone', 'Reed', 'Hayes', 'Cooper',
    'Bell', 'Ward', 'Price', 'Long', 'Shaw', 'Ross', 'Burns', 'Grant',
    'Dean', 'Cole', 'Rice', 'West', 'Hart', 'Wade', 'Hull', 'Dunn'
];

const DOMAINS = [
    'protonmail.com', 'tutanota.com', 'gmail.com', 'yahoo.com', 'outlook.com',
    'fastmail.com', 'zoho.com', 'icloud.com', 'aol.com', 'mail.com',
    'yandex.com', 'gmx.com', 'inbox.com', 'hushmail.com'
];

const BIOS = [
    'Been coding since middle school. Python and JavaScript mostly.',
    'Networking enthusiast. Love setting up home labs.',
    'Full-stack developer by day, CTF player by night.',
    'Just here to learn and have fun with the community.',
    'Interested in cybersecurity and ethical hacking.',
    'Database admin who loves optimizing queries.',
    'Frontend developer obsessed with CSS animations.',
    'Linux sysadmin. Arch btw.',
    'Mobile app developer. Flutter and React Native.',
    'Game developer working on indie projects.',
    'AI and machine learning enthusiast.',
    'DevOps engineer. Docker and Kubernetes all day.',
    'Embedded systems programmer. C and Rust.',
    'Blockchain developer exploring Web3.',
    'UI/UX designer who also codes.',
    'Computer science student. Second year.',
    'Self-taught programmer. Started with HTML in 2018.',
    'Competitive programmer. Love algorithmic challenges.',
    'Open source contributor. Mostly JavaScript projects.',
    'Cloud architect working with AWS and Azure.',
    'Tech support turned developer. Wild journey.',
    'Data scientist working with Python and R.',
    'Network security specialist. CCNA certified.',
    'Hardware tinkerer. Raspberry Pi and Arduino.',
    'Web scraping enthusiast. Respect robots.txt.',
    'Backend developer. Node.js and Go.',
    'System administrator managing 50+ servers.',
    'Penetration tester (legally). OSCP studying.',
    'Student developer. Learning something new every day.',
    'IT consultant helping small businesses.',
    'Freelance developer. Remote work is the best.',
    'Computer engineering graduate. Looking for opportunities.',
    'Tech blogger. Writing about development trends.',
    'Digital forensics student. Fascinated by incident response.',
    'QA engineer. Breaking things so users don\'t have to.',
    'Database designer. Normalization is my thing.',
    'Graphic designer learning to code.',
    'Project manager with a technical background.',
    'Retired sysadmin. Still can\'t stop learning.',
    'Hobbyist programmer. Building tools for fun.',
    '',
    '',
    '',
    '',
    ''
];

const PHONE_PREFIXES = [
    '+1', '+44', '+49', '+33', '+61', '+81', '+91', '+55',
    '+34', '+39', '+82', '+46', '+47', '+31', '+41', '+64'
];

const ADJECTIVES = [
    'silent', 'bright', 'swift', 'calm', 'bold', 'keen', 'warm', 'cool',
    'sharp', 'clear', 'deep', 'wise', 'fair', 'pure', 'true', 'strong',
    'gentle', 'vivid', 'steady', 'quick', 'dark', 'light', 'brave', 'free',
    'wild', 'rare', 'fresh', 'prime', 'grand', 'noble'
];

const NOUNS = [
    'falcon', 'river', 'summit', 'crystal', 'ember', 'harbor', 'meadow', 'cipher',
    'prism', 'orbit', 'bridge', 'canyon', 'beacon', 'marble', 'forest', 'coral',
    'thunder', 'aurora', 'delta', 'gale', 'frost', 'spark', 'stone', 'wave',
    'ridge', 'pearl', 'flame', 'grove', 'dusk', 'reef'
];

// builds a 4-word phrase with a random number suffix
function generateRecoveryPhrase() {
    const parts = [];
    for (let i = 0; i < 4; i++) {
        const pool = i % 2 === 0 ? ADJECTIVES : NOUNS;
        parts.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    const num = Math.floor(Math.random() * 900) + 100;
    return parts.join('-') + '-' + num;
}

// random international phone number
function generatePhone() {
    const prefix = PHONE_PREFIXES[Math.floor(Math.random() * PHONE_PREFIXES.length)];
    let number = '';
    for (let i = 0; i < 9; i++) {
        number += Math.floor(Math.random() * 10);
    }
    return `${prefix} ${number.slice(0, 3)}-${number.slice(3, 6)}-${number.slice(6)}`;
}

// random date in 2019-2020
function generateJoinDate() {
    const year = 2019 + Math.floor(Math.random() * 2);
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// main handler - creates admin + 199 random members and inserts them all
export default async ({ req, res, log, error }) => {
    try {
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        const usedUsernames = new Set();
        const usedPhrases = new Set();
        const members = [];

        members.push({
            username: 'serveradmin',
            display_name: 'ServerAdmin',
            email: 'admin@bytevault.community',
            phone: '+1 800-000-0001',
            join_date: '2019-01-15',
            role: 'admin',
            bio: 'Community founder and server administrator. Keeping things running smoothly.',
            recovery_phrase: 'admin-master-vault-key-001'
        });
        usedUsernames.add('serveradmin');
        usedPhrases.add('admin-master-vault-key-001');

        for (let i = 0; i < 199; i++) {
            const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
            const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
            const domain = DOMAINS[Math.floor(Math.random() * DOMAINS.length)];

            let username = (firstName + lastName).toLowerCase().replace(/[^a-z0-9]/g, '');
            const suffix = Math.floor(Math.random() * 99);
            username += suffix;
            while (usedUsernames.has(username)) {
                username += Math.floor(Math.random() * 9);
            }
            usedUsernames.add(username);

            let phrase = generateRecoveryPhrase();
            while (usedPhrases.has(phrase)) {
                phrase = generateRecoveryPhrase();
            }
            usedPhrases.add(phrase);

            const bio = BIOS[Math.floor(Math.random() * BIOS.length)];

            members.push({
                username,
                display_name: `${firstName} ${lastName}`,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase().replace(/'/g, '')}@${domain}`,
                phone: generatePhone(),
                join_date: generateJoinDate(),
                role: 'member',
                bio: bio || undefined,
                recovery_phrase: phrase
            });
        }

        let created = 0;
        for (const member of members) {
            const doc = { ...member };
            if (!doc.bio) delete doc.bio;
            await databases.createDocument(PHASE_ONE_DB, COMMUNITY_COLLECTION, ID.unique(), doc);
            created++;
            if (created % 25 === 0) {
                log(`Created ${created}/${members.length} members...`);
            }
        }

        log(`Seeding complete. Created ${created} community members.`);
        return res.json({ ok: true, message: `Created ${created} community members.` });

    } catch (err) {
        error(`1-seed-community error: ${err.message}`);
        return res.json({ ok: false, message: 'Seed error: ' + err.message }, 500);
    }
};
