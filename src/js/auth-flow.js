// passwordless auth flow using magic links and google oauth
import { account, callFunction } from './appwrite.js';
import { showToast } from './toast.js';
import { initNav } from './nav.js';
import { setBtnLoading } from './utils.js';

const ALLOWED_DOMAINS = ['@stemassiut.moe.edu.eg', '@7210533.xyz'];

const CALLBACK_STATE = {
    magicInFlight: false,
    magicDone: false,
    oauthInFlight: false,
    oauthDone: false
};

// shows a fullscreen spinner overlay during oauth redirects
function showFullscreenLoader() {
    let overlay = document.getElementById('oauthLoader');
    if (overlay) { overlay.style.display = 'flex'; return; }

    overlay = document.createElement('div');
    overlay.id = 'oauthLoader';
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:var(--bg, #f8f8f8);z-index:9999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1.5rem;';
    overlay.innerHTML = `
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#da3533" stroke-width="2.5" stroke-linecap="round">
            <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
            <path d="M12 2a10 10 0 0 1 10 10">
                <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/>
            </path>
        </svg>
        <p style="font-family:'Outfit',sans-serif;font-weight:700;color:#4c0900;font-size:1.1rem;">Verifying your account...</p>
    `;
    document.body.appendChild(overlay);
}

// removes the fullscreen loader overlay
function hideFullscreenLoader() {
    const overlay = document.getElementById('oauthLoader');
    if (overlay) overlay.remove();
}

// init nav and detect auth page on load
document.addEventListener('DOMContentLoaded', () => {
    initNav();
    detectPage();
});

// routes to the right handler based on url params and page path
function detectPage() {
    const params = new URLSearchParams(window.location.search);

    if (params.get('oauth') === 'google' || params.get('error') === 'oauth') {
        handleOAuthCallback();
        return;
    }

    if (params.get('token') && params.get('email')) {
        handleMagicLinkCallback();
        return;
    }

    const path = window.location.pathname;

    if (path.includes('signup')) initSignup();
    else if (path.includes('login')) initLogin();
}

// wires up the login form with magic link and google button
function initLogin() {
    const form = document.getElementById('loginForm');
    const googleBtn = document.querySelector('.google-btn');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('emailInput')?.value?.trim();

        if (!email) {
            showToast('Please enter your email.', 'error');
            return;
        }

        const normalizedEmail = email.toLowerCase();
        if (!ALLOWED_DOMAINS.some(domain => normalizedEmail.endsWith(domain))) {
            showToast('Only @stemassiut.moe.edu.eg emails are allowed.', 'error');
            const emailInput = document.getElementById('emailInput');
            if (emailInput) emailInput.classList.add('error');
            return;
        }
        const btn = document.getElementById('loginBtn');
        setBtnLoading(btn, true, 'Send Magic Link');

        try {
            const result = await callFunction('send-magic-link', { email, type: 'login' });

            if (result.ok) {
                document.getElementById('loginCard').style.display = 'none';
                const checkCard = document.getElementById('checkEmailCard');
                checkCard.style.display = '';
                document.getElementById('checkEmailText').innerHTML =
                    `We sent a magic link to <strong>${email}</strong>. Click it to log in.`;
            } else if (result.needsSignup) {
                showToast('No account found. Redirecting to sign up...', 'error');
                setTimeout(() => { window.location.href = 'signup.html'; }, 1500);
            } else {
                showToast(result.message, 'error');
                setBtnLoading(btn, false, 'Send Magic Link');
            }
        } catch (err) {
            showToast('Failed to send magic link. Try again.', 'error');
            setBtnLoading(btn, false, 'Send Magic Link');
        }
    });

    if (googleBtn) {
        googleBtn.addEventListener('click', () => handleGoogleAuth());
    }
}

// wires up the signup form with handle, magic link, and google button
function initSignup() {
    const form = document.getElementById('signupForm');
    const googleBtn = document.querySelector('.google-btn');
    if (!form) return;

    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    const emailInput = document.getElementById('emailInput');

    if (emailParam && emailInput) {
        emailInput.value = emailParam;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const handle = document.getElementById('handleInput')?.value?.trim();
        const email = document.getElementById('emailInput')?.value?.trim();

        if (!handle || !email) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        const normalizedEmail = email.toLowerCase();
        if (!ALLOWED_DOMAINS.some(domain => normalizedEmail.endsWith(domain))) {
            showToast('Only @stemassiut.moe.edu.eg emails can register.', 'error');
            return;
        }

        const btn = document.getElementById('signupBtn');
        setBtnLoading(btn, true, 'Send Magic Link');

        try {
            const result = await callFunction('send-magic-link', { email, handle, type: 'signup' });

            if (result.ok) {
                document.getElementById('signupCard').style.display = 'none';
                const checkCard = document.getElementById('checkEmailCard');
                checkCard.style.display = '';
                document.getElementById('checkEmailText').innerHTML =
                    `We sent a magic link to <strong>${email}</strong>. Click it to complete your registration.`;
            } else if (result.alreadyExists) {
                showToast('Account already exists. Redirecting to login...', 'error');
                setTimeout(() => { window.location.href = 'login.html'; }, 1500);
            } else {
                showToast(result.message, 'error');
                setBtnLoading(btn, false, 'Send Magic Link');
            }
        } catch (err) {
            showToast('Failed to send magic link. Try again.', 'error');
            setBtnLoading(btn, false, 'Send Magic Link');
        }
    });

    if (googleBtn) {
        googleBtn.addEventListener('click', () => handleGoogleAuth());
    }
}

// verifies the magic link token from the url and creates a session
async function handleMagicLinkCallback() {
    if (CALLBACK_STATE.magicInFlight || CALLBACK_STATE.magicDone) return;
    CALLBACK_STATE.magicInFlight = true;
    CALLBACK_STATE.magicDone = true;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const email = params.get('email');

    window.history.replaceState({}, '', window.location.pathname);
    showFullscreenLoader();

    if (!token || !email) {
        hideFullscreenLoader();
        showToast('Invalid or expired link.', 'error');
        return;
    }

    try {
        const result = await callFunction('verify-magic-link', { token, email });

        if (result.ok) {
            await account.createSession(result.userId, result.secret);

            showToast(result.message, 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        } else {
            hideFullscreenLoader();
            showToast(result.message, 'error');
        }
    } catch (err) {
        hideFullscreenLoader();
        showToast('Magic link verification failed. Please try again.', 'error');
    } finally {
        CALLBACK_STATE.magicInFlight = false;
    }
}

// kicks off the google oauth token flow
async function handleGoogleAuth() {
    try {
        try { await account.deleteSession('current'); } catch { }

        const currentPage = window.location.href.split('?')[0];
        account.createOAuth2Token(
            'google',
            `${currentPage}?oauth=google`,
            `${currentPage}?error=oauth`
        );
    } catch (err) {
        showToast('Google sign-in failed.', 'error');
    }
}

// handles the google oauth redirect, creates session and validates server-side
export async function handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);

    const isOAuthError = params.get('error') === 'oauth';
    const isOAuthSuccess = params.get('oauth') === 'google';

    if (!isOAuthError && !isOAuthSuccess) return;
    if (CALLBACK_STATE.oauthInFlight || CALLBACK_STATE.oauthDone) return;

    CALLBACK_STATE.oauthInFlight = true;
    CALLBACK_STATE.oauthDone = true;

    try {
        if (isOAuthError) {
            showToast('Google sign-in was cancelled or failed.', 'error');
            window.history.replaceState({}, '', window.location.pathname);
            return;
        }

        const userId = params.get('userId');
        const secret = params.get('secret');

        if (isOAuthSuccess) {
        window.history.replaceState({}, '', window.location.pathname);
        showFullscreenLoader();

        try {
            if (!userId || !secret) {
                throw new Error('Missing OAuth parameters from redirect.');
            }

            await account.createSession(userId, secret);

            const user = await account.get();

            if (!ALLOWED_DOMAINS.some(domain => user.email.toLowerCase().endsWith(domain))) {
                showToast('Only @stemassiut.moe.edu.eg emails are allowed.', 'error');
            }

            const result = await callFunction('validate-google-auth', {});

            if (!result.ok) {
                try { await account.deleteSession('current'); } catch { }
                hideFullscreenLoader();
                showToast(result.message, 'error');
                return;
            }

            showToast(result.message, 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1000);

        } catch (err) {
            try { await account.deleteSession('current'); } catch { }
            hideFullscreenLoader();
            showToast('Google sign-in failed. Please try again.', 'error');
        }
        }
    } finally {
        CALLBACK_STATE.oauthInFlight = false;
    }
}
