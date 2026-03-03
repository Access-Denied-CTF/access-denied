import { account, callFunction } from './appwrite.js';
import { showToast } from './toast.js';
import { initNav } from './nav.js';
import { initTeams } from './teams.js';

// spinner svg for inside buttons and avatar overlay
function spinnerSvg(size = 22, color = "white") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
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

    // state variables for smart save button
    let originalHandle = '';
    let originalAvatar = '';
    let currentHandle = '';
    let currentAvatar = '';
    let isRandomRequested = false;

    // populate profile form
    const prefs = user.prefs || {};
    const handleInput = document.getElementById('handleInput');
    const emailInput = document.getElementById('emailInput');
    const avatarPreview = document.getElementById('avatarPreview');

    if (handleInput) {
        originalHandle = prefs.handle || user.name || '';
        currentHandle = originalHandle;
        handleInput.value = currentHandle;
    }
    if (emailInput) {
        emailInput.value = user.email || '';
    }

    if (avatarPreview) {
        originalAvatar = prefs.avatar;
        if (!originalAvatar) {
            const seed = Math.random().toString(36).substring(2, 10);
            originalAvatar = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;
        }
        currentAvatar = originalAvatar;
        avatarPreview.src = currentAvatar;
    }

    // hide loader, show content
    if (loader) loader.style.display = 'none';
    if (content) content.style.display = '';

    // fetch teams (loads UI asynchronously)
    await initTeams();

    // smart save button logic
    const saveBtn = document.getElementById('saveProfileBtn');

    function checkChanges() {
        if (!saveBtn) return;
        const hasChanges = (currentHandle !== originalHandle) || (currentAvatar !== originalAvatar) || isRandomRequested;

        saveBtn.disabled = !hasChanges;
        if (hasChanges) {
            saveBtn.style.opacity = '1';
            saveBtn.style.cursor = 'pointer';
        } else {
            saveBtn.style.opacity = '0.5';
            saveBtn.style.cursor = 'not-allowed';
        }
    }

    // monitor handle changes
    if (handleInput) {
        handleInput.addEventListener('input', (e) => {
            currentHandle = e.target.value.trim();
            checkChanges();
        });
    }

    // random avatar setup
    const avatarWrapper = document.getElementById('avatarWrapper');
    const randomAvatarBtn = document.getElementById('randomAvatarBtn');

    // dynamically add the avatar loader overlay to HTML
    let avatarLoaderOverlay = null;
    if (avatarWrapper) {
        avatarLoaderOverlay = document.createElement('div');
        avatarLoaderOverlay.style.position = 'absolute';
        avatarLoaderOverlay.style.top = '0';
        avatarLoaderOverlay.style.left = '0';
        avatarLoaderOverlay.style.width = '100%';
        avatarLoaderOverlay.style.height = '100%';
        avatarLoaderOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
        avatarLoaderOverlay.style.display = 'flex';
        avatarLoaderOverlay.style.alignItems = 'center';
        avatarLoaderOverlay.style.justifyContent = 'center';
        avatarLoaderOverlay.style.opacity = '0';
        avatarLoaderOverlay.style.transition = 'opacity 0.2s ease';
        avatarLoaderOverlay.style.pointerEvents = 'none'; // doesn't block clicks

        avatarLoaderOverlay.innerHTML = spinnerSvg(36, "white");
        avatarWrapper.appendChild(avatarLoaderOverlay);
    }

    function toggleAvatarSpinner(show) {
        if (avatarLoaderOverlay) {
            avatarLoaderOverlay.style.opacity = show ? '1' : '0';
        }
    }

    if (randomAvatarBtn) {
        randomAvatarBtn.addEventListener('click', () => {
            const seed = Math.random().toString(36).substring(2, 10);

            toggleAvatarSpinner(true);

            // tiny artificial delay to act like it's "generating"
            setTimeout(() => {
                isRandomRequested = true;
                currentAvatar = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;

                // wait for image to load before removing spinner if we can, or just remove and let it load natively
                avatarPreview.onload = () => {
                    toggleAvatarSpinner(false);
                    checkChanges();
                };
                avatarPreview.src = currentAvatar;

            }, 300);
        });
    }

    // profile form save
    const profileForm = document.getElementById('profileForm');

    if (profileForm && saveBtn) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!currentHandle) {
                showToast('Handle cannot be empty.', 'error');
                return;
            }

            const originalText = saveBtn.textContent;
            saveBtn.disabled = true;
            saveBtn.innerHTML = spinnerSvg();
            saveBtn.style.opacity = '1';
            saveBtn.style.cursor = 'not-allowed';

            try {
                // Show spinner on avatar
                toggleAvatarSpinner(true);

                // prepare payload for our backend function
                // no need to send userId anymore, the backend knows who we are!
                const payload = {
                    handle: currentHandle,
                    isRandomAvatar: isRandomRequested
                };

                if (isRandomRequested) {
                    // Send the dicebear URL we currently preview as the avatar "base64"
                    payload.avatarBase64 = currentAvatar;
                }

                // call our secure backend function
                const result = await callFunction('update-profile', payload);

                if (!result.ok) {
                    throw new Error(result.message || 'Failed to update profile.');
                }

                showToast('Profile updated!', 'success');

                // sync state so button disables again
                originalHandle = result.handle;
                originalAvatar = result.avatar;
                currentAvatar = result.avatar;
                isRandomRequested = false;

                if (avatarPreview) {
                    avatarPreview.src = currentAvatar;
                }

                checkChanges();

            } catch (err) {
                showToast(err.message || 'Failed to update profile.', 'error');
                // button reverts to active state to let them try again
                saveBtn.disabled = false;
                saveBtn.style.cursor = 'pointer';
            } finally {
                toggleAvatarSpinner(false);
                saveBtn.textContent = originalText;
            }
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
