import { TESTING_PHASE_SCOPE } from './testing-config.js';

// mounts a small qa banner near the top of the current page
export function mountTestingBanner({
    afterSelector = 'nav',
    title = 'testing branch',
    text = TESTING_PHASE_SCOPE.summary
} = {}) {
    if (document.querySelector('.testing-banner')) return;

    const banner = document.createElement('section');
    banner.className = 'testing-banner';
    banner.innerHTML = `
        <div class="testing-banner__pill">qa scope</div>
        <div class="testing-banner__content">
            <p class="testing-banner__title">${title}</p>
            <p class="testing-banner__text">${text}</p>
        </div>
    `;

    const anchor = document.querySelector(afterSelector);
    if (anchor?.parentElement) {
        anchor.insertAdjacentElement('afterend', banner);
        return;
    }

    document.body.prepend(banner);
}
