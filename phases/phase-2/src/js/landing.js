// correctora landing page interactions
import { mountTestingBanner } from '../../../../src/js/testing-banner.js';

document.addEventListener('DOMContentLoaded', () => {
    mountTestingBanner({
        title: 'phase 2 qa',
        text: 'landing and dashboard navigation are active here. desktop packages and privileged integrations stay hidden on this branch.'
    });

    // smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // mobile menu toggle
    const toggle = document.getElementById('mobileToggle');
    const menu = document.getElementById('mobileMenu');
    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            menu.classList.toggle('open');
        });

        menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menu.classList.remove('open');
            });
        });
    }
});
