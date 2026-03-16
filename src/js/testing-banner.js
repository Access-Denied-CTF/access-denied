import { TESTING_PHASE_SCOPE } from './testing-config.js';

// mounts a full-width testing notice at the top of the current page
export function mountTestingBanner({
    text = TESTING_PHASE_SCOPE.summary
} = {}) {
    if (document.querySelector('.testing-banner')) return;

    const banner = document.createElement('div');
    banner.className = 'testing-banner';
    banner.innerHTML = `
        <p class="testing-banner__text">${text}</p>
    `;

    document.body.prepend(banner);
}
