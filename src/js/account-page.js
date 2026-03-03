// account-page.js - handles account page logic (profile update, logout, avatar upload)
import { account, callFunction } from './appwrite.js';
import { showToast } from './toast.js';
import { initNav } from './nav.js';

// spinner svg for inside buttons
function spinnerSvg() {
    return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
}

const MAX_IMAGE_SIZE_MB = 10;

// helper to convert file to base64
const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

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
    let selectedAvatarFile = null;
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

    // avatar upload logic
    const avatarWrapper = document.getElementById('avatarWrapper');
    const avatarUpload = document.getElementById('avatarUpload');
    const randomAvatarBtn = document.getElementById('randomAvatarBtn');

    if (avatarWrapper && avatarUpload) {
        avatarWrapper.addEventListener('click', () => {
            avatarUpload.click();
        });

        avatarUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // check type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                showToast('Only JPG, PNG, GIF, and WEBP allowed.', 'error');
                avatarUpload.value = '';
                return;
            }

            // check size 
            if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
                showToast(`Image too large. Max ${MAX_IMAGE_SIZE_MB}MB.`, 'error');
                avatarUpload.value = '';
                return;
            }

            selectedAvatarFile = file;
            isRandomRequested = false;
            currentAvatar = URL.createObjectURL(file);
            avatarPreview.src = currentAvatar;
            checkChanges();
        });
    }

    if (randomAvatarBtn) {
        randomAvatarBtn.addEventListener('click', () => {
            const seed = Math.random().toString(36).substring(2, 10);
            selectedAvatarFile = null;

            const avatarOverlay = document.getElementById('avatarOverlay');
            if (avatarOverlay) {
                avatarOverlay.innerHTML = spinnerSvg();
                avatarOverlay.style.opacity = '1';
            }

            // tiny artificial delay just to show the spinner briefly like it's "generating"
            setTimeout(() => {
                isRandomRequested = true;
                currentAvatar = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;
                avatarPreview.src = currentAvatar;

                if (avatarUpload) avatarUpload.value = '';

                if (avatarOverlay) {
                    avatarOverlay.innerHTML = 'CHANGE';
                    avatarOverlay.style.opacity = '';
                }

                checkChanges();
            }, 400);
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
                // prepare payload for our new backend function
                const payload = {
                    userId: user.$id,
                    handle: currentHandle,
                    isRandomAvatar: isRandomRequested
                };

                // if user uploaded a real file, convert to base64
                if (selectedAvatarFile) {
                    payload.avatarBase64 = await toBase64(selectedAvatarFile);
                    payload.mimeType = selectedAvatarFile.type;
                } else if (isRandomRequested) {
                    // Send the dicebear URL we currently preview as the avatar "base64"
                    payload.avatarBase64 = currentAvatar;
                }

                // Show spinner on avatar
                const avatarOverlay = document.getElementById('avatarOverlay');
                if (avatarOverlay) {
                    avatarOverlay.innerHTML = spinnerSvg();
                    avatarOverlay.style.opacity = '1';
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
                selectedAvatarFile = null;
                isRandomRequested = false;

                // update image src in case the backend gave us the definitive URL
                if (avatarPreview) {
                    avatarPreview.src = currentAvatar;
                }

                checkChanges();

            } catch (err) {
                showToast(err.message || 'Failed to update profile.', 'error');
                // button reverts to active state to let them try again
                saveBtn.disabled = false;
                saveBtn.style.cursor = 'pointer';
            }

            // Restore overlay
            const avatarOverlay = document.getElementById('avatarOverlay');
            if (avatarOverlay) {
                avatarOverlay.innerHTML = 'CHANGE';
                avatarOverlay.style.opacity = '';
            }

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
