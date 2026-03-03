// modal.js - custom popup system so we never use those ugly browser alerts again
// supports confirm, prompt, and alert dialogs, all promise-based

// lil helper to make the spinner svg for buttons
function spinnerSvg(size = 20, color = "white") {
    return `<svg class="btn-spinner" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" style="vertical-align: middle;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
}

// creates and shows a modal overlay, returns references to the elements
function createModal({ title, message, wide = false }) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const card = document.createElement('div');
    card.className = `modal-card${wide ? ' wide' : ''}`;

    const titleEl = document.createElement('h2');
    titleEl.className = 'modal-title';
    titleEl.textContent = title;
    card.appendChild(titleEl);

    if (message) {
        const msgEl = document.createElement('p');
        msgEl.className = 'modal-message';
        msgEl.textContent = message;
        card.appendChild(msgEl);
    }

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    // gotta trigger reflow before adding active class for the animation
    requestAnimationFrame(() => {
        overlay.classList.add('active');
    });

    return { overlay, card };
}

// kill a modal with a nice fade out
function destroyModal(overlay) {
    overlay.classList.remove('active');
    setTimeout(() => overlay.remove(), 250);
}

/**
 * shows a confirm dialog - returns true if confirmed, false if cancelled
 * usage: const yes = await showConfirm('Are you sure?', 'This cant be undone', 'Yes', 'Nope');
 */
export function showConfirm(title, message, confirmText = 'Confirm', cancelText = 'Cancel') {
    return new Promise((resolve) => {
        const { overlay, card } = createModal({ title, message });

        const actions = document.createElement('div');
        actions.className = 'modal-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'auth-btn secondary-btn';
        cancelBtn.textContent = cancelText;
        cancelBtn.type = 'button';

        const confirmBtn = document.createElement('button');
        confirmBtn.className = 'auth-btn';
        confirmBtn.textContent = confirmText;
        confirmBtn.type = 'button';

        actions.appendChild(cancelBtn);
        actions.appendChild(confirmBtn);
        card.appendChild(actions);

        cancelBtn.addEventListener('click', () => {
            destroyModal(overlay);
            resolve(false);
        });

        confirmBtn.addEventListener('click', () => {
            destroyModal(overlay);
            resolve(true);
        });

        // clicking the dark overlay also cancels
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                destroyModal(overlay);
                resolve(false);
            }
        });
    });
}

/**
 * shows a prompt dialog - returns the input value or null if cancelled
 * usage: const name = await showPrompt('Team Name', 'Pick something cool', 'Anonymous Hackers');
 */
export function showPrompt(title, message, placeholder = '', defaultValue = '') {
    return new Promise((resolve) => {
        const { overlay, card } = createModal({ title, message });

        const input = document.createElement('input');
        input.className = 'modal-input';
        input.type = 'text';
        input.placeholder = placeholder;
        input.value = defaultValue;
        card.appendChild(input);

        const actions = document.createElement('div');
        actions.className = 'modal-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'auth-btn secondary-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.type = 'button';

        const confirmBtn = document.createElement('button');
        confirmBtn.className = 'auth-btn';
        confirmBtn.textContent = 'Confirm';
        confirmBtn.type = 'button';

        actions.appendChild(cancelBtn);
        actions.appendChild(confirmBtn);
        card.appendChild(actions);

        // auto focus the input
        setTimeout(() => input.focus(), 100);

        // enter key submits
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                destroyModal(overlay);
                resolve(input.value.trim());
            }
        });

        cancelBtn.addEventListener('click', () => {
            destroyModal(overlay);
            resolve(null);
        });

        confirmBtn.addEventListener('click', () => {
            destroyModal(overlay);
            resolve(input.value.trim());
        });

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                destroyModal(overlay);
                resolve(null);
            }
        });
    });
}

/**
 * shows an invite join modal - returns the button reference for spinner handling
 * the confirm callback receives the modal elements so callers can control the button state
 * usage: showInviteModal(async (modal) => { ... await joinTeam(); modal.close(); });
 */
export function showInviteModal(onConfirm, onDecline) {
    const { overlay, card } = createModal({
        title: 'Join Team?',
        message: "You've been invited to join a hacker squad. Are you ready?",
        wide: true
    });

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    const declineBtn = document.createElement('button');
    declineBtn.className = 'auth-btn secondary-btn';
    declineBtn.textContent = 'Nope.';
    declineBtn.type = 'button';

    const joinBtn = document.createElement('button');
    joinBtn.className = 'auth-btn';
    joinBtn.textContent = 'Join Team';
    joinBtn.type = 'button';

    actions.appendChild(declineBtn);
    actions.appendChild(joinBtn);
    card.appendChild(actions);

    // helpers the callback can use
    const modal = {
        close: () => destroyModal(overlay),
        setLoading: (loading) => {
            if (loading) {
                joinBtn.disabled = true;
                joinBtn.dataset.originalText = joinBtn.textContent;
                joinBtn.innerHTML = spinnerSvg(20, 'white');
            } else {
                joinBtn.disabled = false;
                joinBtn.textContent = joinBtn.dataset.originalText || 'Join Team';
            }
        }
    };

    joinBtn.addEventListener('click', () => {
        if (onConfirm) onConfirm(modal);
    });

    declineBtn.addEventListener('click', () => {
        destroyModal(overlay);
        if (onDecline) onDecline();
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            destroyModal(overlay);
            if (onDecline) onDecline();
        }
    });

    return modal;
}
