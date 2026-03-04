const STORAGE_KEY = 'bv_hint_bar_hidden';

export function initHintBar() {
    const hintBar = document.getElementById('hintBar');
    const closeBtn = document.getElementById('hintBarClose');
    const toggleBtn = document.getElementById('hintToggle');

    if (!hintBar || !closeBtn || !toggleBtn) return;

    const isHidden = localStorage.getItem(STORAGE_KEY) === 'true';
    if (isHidden) {
        hintBar.classList.add('hidden');
    }

    closeBtn.addEventListener('click', () => {
        hintBar.classList.add('hidden');
        localStorage.setItem(STORAGE_KEY, 'true');
    });

    toggleBtn.addEventListener('click', () => {
        const currentlyHidden = hintBar.classList.contains('hidden');
        if (currentlyHidden) {
            hintBar.classList.remove('hidden');
            localStorage.setItem(STORAGE_KEY, 'false');
        } else {
            hintBar.classList.add('hidden');
            localStorage.setItem(STORAGE_KEY, 'true');
        }
    });
}
