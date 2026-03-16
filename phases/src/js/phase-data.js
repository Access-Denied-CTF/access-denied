// phase metadata - titles, descriptions, rewards, and mascot images
import rac2Img from '../../../images/Rac-2.png';
import chameleonImg from '../../../images/surr-chameleon.svg';
import octopusImg from '../../../images/urban-line-octopus.svg';
import creatureImg from '../../../images/surr-creature-2.svg';

export const PHASES = {
    1: {
        num: '01',
        title: 'The Silent Thief',
        tagline: 'Access Denied? ... Good thing the window was open.',
        setting: 'A developer community platform from 2020 was running on BaaS.',
        description: `<p>This testing scenario uses a community forum interface with seeded announcements, member listings, and a read-only account page.</p>
<p>Use it to validate page structure, responsive navigation, loading states, and the sanitized handling of member data without exposing live competition material.</p>`,
        qaMission: `<p>Review the forum shell, locked channels, member panel, account layout, and mobile navigation. Sensitive fields remain masked on this branch.</p>`,
        qaActionNote: 'Use start, open, and reset to validate the flow. Verification is intentionally hidden on the testing branch.',
        layers: '1',
        reward: 'Certificate + 6-Month DataCamp Premium',
        mascotPath: rac2Img,
        phaseUrl: 'phase-1/index.html',
        rewardLinks: [
            {
                label: 'Claim DataCamp Premium (6 Months)',
                url: 'https://www.datacamp.com/groups/shared_links/601a109dc4505142dda10c8a69017a11517521b6e8acd90aeee25c448bb5f55f',
                note: 'You must register with the same email you used in the competition.'
            }
        ],
        rewardNote: 'Your participation certificate will be sent after the competition ends.'
    },
    2: {
        num: '02',
        title: 'The Perfect Imposter',
        tagline: 'Access Denied? ... But I\'m wearing the right colors.',
        setting: 'A professional AI grammar correction company portal - Correctora AI.',
        description: `<p>This testing scenario covers the Correctora AI landing page and employee dashboard experience.</p>
<p>Use it to review responsive behavior, section navigation, protected-state rendering, and the QA-safe masking of privileged content.</p>`,
        qaMission: `<p>Review the landing page, employee dashboard sections, role badge rendering, and mobile behavior. Privileged integrations and desktop artifacts stay hidden on this branch.</p>`,
        qaActionNote: 'Use start, open, and reset to validate the flow. Verification is intentionally hidden on the testing branch.',
        layers: '1',
        reward: 'Hidden (^-^*)',
        mascotPath: chameleonImg,
        phaseUrl: 'phase-2/index.html',
        rewardLinks: [],
        rewardNote: ''
    },
    3: {
        num: '03',
        title: 'The Phantom Catch',
        tagline: 'Access Denied? ... Slipping through the pipes.',
        setting: 'Reserved for the live competition launch.',
        description: `<p>This phase is not exposed on the testing branch.</p>
<p>Later competition content stays closed so testers can focus on the public web flow for phases 1 and 2 only.</p>`,
        qaMission: `<p>This phase remains unavailable in QA.</p>`,
        qaActionNote: 'No testing actions are available for this phase on this branch.',
        layers: '1',
        reward: 'Held for live competition',
        mascotPath: octopusImg,
        phaseUrl: null,
        rewardLinks: [],
        rewardNote: ''
    },
    4: {
        num: '04',
        title: 'The System Ghost',
        tagline: 'Access Denied? ... I redefine the rules.',
        setting: 'Details coming soon...',
        description: '<p>This phase remains closed on the testing branch.</p>',
        qaMission: '<p>This phase remains unavailable in QA.</p>',
        qaActionNote: 'No testing actions are available for this phase on this branch.',
        layers: '?',
        reward: 'Held for live competition',
        mascotPath: creatureImg,
        phaseUrl: null,
        rewardLinks: [],
        rewardNote: ''
    }
};
