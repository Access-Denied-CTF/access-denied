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
        description: `<p>Welcome to your first challenge. You are about to enter a community forum that runs on a Backend-as-a-Service platform. The forum has members, an admin, and what appears to be a normal setup.</p>
<p>Your mission is simple on paper: find a specific piece of private information about a specific member. You will be told exactly which member and what to look for once you start.</p>
<p>Once you start, you can come back to this page anytime to enter the flag you found. The phase will open in a new tab so you can work on it side by side.</p>`,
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
        description: '<p>Details coming soon...</p>',
        layers: '?',
        reward: 'Hidden (^-^*)',
        mascotPath: chameleonImg,
        phaseUrl: null,
        rewardLinks: [],
        rewardNote: ''
    },
    3: {
        num: '03',
        title: 'The Deep Threat',
        tagline: 'Access Denied? ... Slipping through the pipes.',
        description: '<p>Details coming soon...</p>',
        layers: '?',
        reward: '50 EGP + Domain (.tech/.online)',
        mascotPath: octopusImg,
        phaseUrl: null,
        rewardLinks: [],
        rewardNote: ''
    },
    4: {
        num: '04',
        title: 'The System Ghost',
        tagline: 'Access Denied? ... I redefine the rules.',
        description: '<p>Details coming soon...</p>',
        layers: '?',
        reward: '1000 EGP Grand Prize',
        mascotPath: creatureImg,
        phaseUrl: null,
        rewardLinks: [],
        rewardNote: ''
    }
};
