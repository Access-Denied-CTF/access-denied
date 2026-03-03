// account-page.js - handles account page logic (profile update, logout)
import { account } from './appwrite.js';
import { showToast } from './toast.js';
import { initNav } from './nav.js';

// spinner svg for inside buttons
function spinnerSvg() {
    return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
}

document.addEventListener('DOMContentLoaded', async () => {
    initNav();

    const loader = document.getElementById('pageLoader');
    const content = document.getElementById('accountContent');

    // check if user is logged in, redirect if not
    let user;
    try {
        user = await account.get();
    } catch {
        window.location.href = 'login.html';
        return;
    }

    // populate profile form
    const prefs = user.prefs || {};
    const handleInput = document.getElementById('handleInput');
    const emailInput = document.getElementById('emailInput');
    const avatarPreview = document.getElementById('avatarPreview');

    if (handleInput) handleInput.value = prefs.handle || user.name || '';
    if (emailInput) emailInput.value = user.email || '';
    if (avatarPreview && prefs.avatar) {
        avatarPreview.src = prefs.avatar;
    } else if (avatarPreview) {
        const seed = Math.random().toString(36).substring(2, 10);
        avatarPreview.src = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;
    }

    // hide loader, show content
    if (loader) loader.style.display = 'none';
    if (content) content.style.display = '';

    // profile form save
    const profileForm = document.getElementById('profileForm');
    const saveBtn = document.getElementById('saveProfileBtn');

    if (profileForm && saveBtn) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const newHandle = handleInput?.value?.trim();
            if (!newHandle) {
                showToast('Handle cannot be empty.', 'error');
                return;
            }

            const originalText = saveBtn.textContent;
            saveBtn.disabled = true;
            saveBtn.innerHTML = spinnerSvg();

            try {
                const currentPrefs = (await account.get()).prefs || {};
                await account.updatePrefs({
                    ...currentPrefs,
                    handle: newHandle
                });

                await account.updateName(newHandle);
                showToast('Profile updated!', 'success');
            } catch (err) {
                showToast(err.message || 'Failed to update profile.', 'error');
            }

            saveBtn.disabled = false;
            saveBtn.textContent = originalText;
        });
    }

    // logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                await account.deleteSession('current');
                showToast('Logged out successfully.', 'success');
                setTimeout(() => { window.location.href = 'login.html'; }, 800);
            } catch (err) {
                showToast('Logout failed. Try again.', 'error');
            }
        });
    }
});
