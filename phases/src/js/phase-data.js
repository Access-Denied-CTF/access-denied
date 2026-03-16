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
        description: `<p>This testing page uses a forum layout with fixed posts, member lists, and an account page.</p>
<p>Use it to check the layout, menu, loading state, and mobile view without showing live challenge details.</p>`,
        qaMission: `<p>Check the forum, locked channels, member list, account page, and mobile menu. Some private data is hidden on this branch.</p>`,
        qaActionNote: 'After you finish testing phase 1, contact the admin so phase 2 can be opened for you. Flag check is turned off on this branch.',
        testingFollowUp: 'After you finish testing phase 1, contact the admin to open phase 2 testing.',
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
        description: `<p>This testing page covers the Correctora landing page and the employee dashboard.</p>
<p>Use it to check the layout, page sections, links, and mobile behavior without showing live challenge details.</p>`,
        qaMission: `<p>Check the landing page, dashboard sections, and mobile layout. Some secure parts are hidden on this branch.</p>`,
        qaActionNote: 'Use start, open, and reset to test the page flow. Flag check is turned off on this branch.',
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
        qaMission: `<p>This phase is not open for testing.</p>`,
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
        qaMission: '<p>This phase is not open for testing.</p>',
        qaActionNote: 'No testing actions are available for this phase on this branch.',
        layers: '?',
        reward: 'Held for live competition',
        mascotPath: creatureImg,
        phaseUrl: null,
        rewardLinks: [],
        rewardNote: ''
    }
};
