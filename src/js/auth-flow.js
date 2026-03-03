// auth-flow.js - handles all the auth page logic (signup, login, verify, google, forgot password)
import { account, callFunction } from './appwrite.js';
import { showToast } from './toast.js';
import { initNav } from './nav.js';

const ALLOWED_DOMAIN = '@stemassiut.moe.edu.eg';
const RESEND_COOLDOWN = 60;
const RESET_COOLDOWN = 60;

// spinner svg for buttons - white for primary, dark for secondary
function spinnerSvg(dark = false) {
    const color = dark ? '#4c0900' : 'white';
    return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg>`;
}

function setLoading(btn, loading, originalText, isDark = false) {
    if (loading) {
        btn.disabled = true;
        btn.dataset.originalText = originalText || btn.textContent;
        btn.innerHTML = spinnerSvg(isDark);
    } else {
        btn.disabled = false;
        btn.textContent = btn.dataset.originalText || originalText;
    }
}

// fullscreen overlay loader for oauth redirects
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

function hideFullscreenLoader() {
    const overlay = document.getElementById('oauthLoader');
    if (overlay) overlay.remove();
}

// run nav on every page
document.addEventListener('DOMContentLoaded', () => {
    initNav();
    detectPage();
});

// figure out which page we're on and wire it up
function detectPage() {
    const params = new URLSearchParams(window.location.search);

    // handle oauth callback on ANY auth page (or index)
    if (params.get('oauth') === 'google' || params.get('error') === 'oauth') {
        handleOAuthCallback();
        return;
    }

    const path = window.location.pathname;

    if (path.includes('signup')) initSignup();
    else if (path.includes('verify')) initVerify();
    else if (path.includes('login')) initLogin();
    else if (path.includes('forgot-password')) initForgotPassword();
}

// ============= SIGNUP =============
function initSignup() {
    const form = document.getElementById('signupForm');
    const googleBtn = document.querySelector('.google-btn');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const handle = document.getElementById('handleInput')?.value?.trim();
        const email = document.getElementById('emailInput')?.value?.trim();
        const password = document.getElementById('passwordInput')?.value;
        const confirmPassword = document.getElementById('confirmPasswordInput')?.value;

        if (!handle || !email || !password || !confirmPassword) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        // domain check client-side
        if (!email.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
            showToast(`Only ${ALLOWED_DOMAIN} emails can register.`, 'error');
            return;
        }

        if (password !== confirmPassword) {
            showToast('Passwords do not match.', 'error');
            return;
        }

        if (password.length < 8) {
            showToast('Password must be at least 8 characters.', 'error');
            return;
        }

        const btn = form.querySelector('.auth-btn');
        setLoading(btn, true, 'Join The System');

        try {
            const result = await callFunction('send-verification-code', { email, handle, password });

            if (result.ok) {
                showToast(result.message, 'success');
                // store signup data for resend + auto-login
                sessionStorage.setItem('pendingSignup', JSON.stringify({ email, handle, password }));
                setTimeout(() => {
                    window.location.href = `verify.html?email=${encodeURIComponent(email)}`;
                }, 1200);
            } else {
                showToast(result.message, 'error');
                setLoading(btn, false, 'Join The System');
            }
        } catch (err) {
            showToast('Failed to send verification code. Try again.', 'error');
            setLoading(btn, false, 'Join The System');
        }
    });

    if (googleBtn) {
        googleBtn.addEventListener('click', () => handleGoogleAuth());
    }
}

// ============= VERIFY =============
function initVerify() {
    const form = document.querySelector('.auth-form');
    const resendBtn = document.querySelector('.secondary-btn');
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');

    if (!email) {
        window.location.href = 'signup.html';
        return;
    }

    // update text to show which email
    const verifyText = document.querySelector('.verify-text');
    if (verifyText) {
        verifyText.innerHTML = `We sent a 6-digit code to <strong>${email}</strong>. Enter it below.`;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const inputs = document.querySelectorAll('.verify-code-input');
        const code = Array.from(inputs).map(i => i.value).join('');

        if (code.length !== 6) {
            showToast('Please enter the full 6-digit code.', 'error');
            return;
        }

        const btn = form.querySelector('.auth-btn');
        setLoading(btn, true, 'Verify Code');

        try {
            const result = await callFunction('complete-signup', { email, code });

            if (result.ok) {
                showToast(result.message, 'success');

                // auto-login using stored password
                const saved = sessionStorage.getItem('pendingSignup');
                if (saved) {
                    const { password } = JSON.parse(saved);
                    try {
                        await account.createEmailPasswordSession(email, password);
                        sessionStorage.removeItem('pendingSignup');
                        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
                        return;
                    } catch { /* fall through to login redirect */ }
                }

                sessionStorage.removeItem('pendingSignup');
                setTimeout(() => { window.location.href = 'login.html'; }, 1500);
            } else {
                showToast(result.message, 'error');
                setLoading(btn, false, 'Verify Code');
            }
        } catch (err) {
            showToast('Verification failed. Try again.', 'error');
            setLoading(btn, false, 'Verify Code');
        }
    });

    // resend code with cooldown timer
    if (resendBtn) {
        let cooldown = 0;
        let timer = null;

        function startCooldown() {
            cooldown = RESEND_COOLDOWN;
            resendBtn.disabled = true;
            resendBtn.textContent = `Resend Code (${cooldown}s)`;
            timer = setInterval(() => {
                cooldown--;
                resendBtn.textContent = `Resend Code (${cooldown}s)`;
                if (cooldown <= 0) {
                    clearInterval(timer);
                    resendBtn.disabled = false;
                    resendBtn.textContent = 'Resend Code';
                }
            }, 1000);
        }

        resendBtn.addEventListener('click', async () => {
            const saved = sessionStorage.getItem('pendingSignup');
            if (!saved) {
                showToast('Session expired. Please sign up again.', 'error');
                setTimeout(() => { window.location.href = 'signup.html'; }, 1500);
                return;
            }

            const { handle, password } = JSON.parse(saved);
            setLoading(resendBtn, true, 'Resend Code', true);

            try {
                const result = await callFunction('send-verification-code', { email, handle, password });
                if (result.ok) {
                    showToast('New code sent! Check your inbox.', 'success');
                } else {
                    showToast(result.message, 'error');
                }
            } catch (err) {
                showToast('Failed to resend code.', 'error');
            }

            resendBtn.disabled = false;
            startCooldown();
        });

        // start initial cooldown since code was just sent
        startCooldown();
    }
}

// ============= LOGIN =============
function initLogin() {
    const form = document.querySelector('.auth-form');
    const googleBtn = document.querySelector('.google-btn');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = form.querySelector('input[type="email"]')?.value?.trim();
        const password = form.querySelector('input[type="password"]')?.value;

        if (!email || !password) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        const btn = form.querySelector('.auth-btn');
        setLoading(btn, true, 'Authorize');

        try {
            await account.createEmailPasswordSession(email, password);
            showToast('Welcome back, hacker!', 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        } catch (err) {
            showToast(err.message || 'Invalid credentials.', 'error');
            setLoading(btn, false, 'Authorize');
        }
    });

    if (googleBtn) {
        googleBtn.addEventListener('click', () => handleGoogleAuth());
    }
}

// ============= GOOGLE AUTH (shared) =============
async function handleGoogleAuth() {
    try {
        // clean any stale sessions first
        try { await account.deleteSession('current'); } catch { }

        // use createOAuth2Token instead of createOAuth2Session
        // this sends userId + secret back via URL params instead of relying on cookies
        // fixes school google workspace accounts where cookies dont stick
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

// handle google oauth callback
// uses token-based flow: appwrite sends userId + secret in URL, we create session manually
export async function handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);

    if (params.get('error') === 'oauth') {
        console.warn('[OAuth] Callback returned with error=oauth (cancelled or failed)');
        showToast('Google sign-in was cancelled or failed.', 'error');
        window.history.replaceState({}, '', window.location.pathname);
        return;
    }

    if (params.get('oauth') === 'google') {
        const userId = params.get('userId');
        const secret = params.get('secret');

        console.log('[OAuth] Google callback detected', { userId: userId ? 'present' : 'missing', secret: secret ? 'present' : 'missing' });

        // clean url immediately (remove tokens from address bar for security)
        window.history.replaceState({}, '', window.location.pathname);

        // show fullscreen loader while we validate
        showFullscreenLoader();

        try {
            // create session from the oauth token
            if (userId && secret) {
                console.log('[OAuth] Creating session from OAuth token...');
                await account.createSession(userId, secret);
                console.log('[OAuth] Session created successfully');
            }

            // now get the user
            const user = await account.get();
            console.log('[OAuth] Got user:', { id: user.$id, email: user.email, name: user.name });

            // client-side domain check (fast feedback)
            if (!user.email.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
                console.warn(`[OAuth] Domain check failed: ${user.email} not in ${ALLOWED_DOMAIN}`);
                showToast(`Only ${ALLOWED_DOMAIN} emails are allowed.`, 'error');
            }

            // server-side validation (the real enforcement)
            console.log(`[OAuth] Calling validate-google-auth for userId: ${user.$id}`);
            const result = await callFunction('validate-google-auth', { userId: user.$id });
            console.log('[OAuth] validate-google-auth result:', result);

            if (!result.ok) {
                // domain wrong - account already deleted server-side
                try { await account.deleteSession('current'); } catch { }
                hideFullscreenLoader();
                showToast(result.message, 'error');
                return;
            }

            // valid! redirect to home
            showToast(result.message, 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1000);

        } catch (err) {
            console.error('[OAuth] Error in handleOAuthCallback:', {
                message: err.message,
                code: err.code,
                type: err.type,
                full: err
            });
            try { await account.deleteSession('current'); } catch { }
            hideFullscreenLoader();
            showToast('Google sign-in failed. Please try again.', 'error');
        }
    }
}

// ============= FORGOT PASSWORD =============
function initForgotPassword() {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    const code = params.get('code');

    if (email && code) {
        initPasswordResetForm(email, code);
    } else {
        initPasswordRequestForm();
    }
}

function initPasswordRequestForm() {
    const form = document.querySelector('.auth-form');
    if (!form) return;

    let resetCooldown = 0;
    let resetTimer = null;

    function startResetCooldown(btn) {
        resetCooldown = RESET_COOLDOWN;
        btn.disabled = true;
        btn.textContent = `Send Reset Link (${resetCooldown}s)`;
        resetTimer = setInterval(() => {
            resetCooldown--;
            btn.textContent = `Send Reset Link (${resetCooldown}s)`;
            if (resetCooldown <= 0) {
                clearInterval(resetTimer);
                btn.disabled = false;
                btn.textContent = 'Send Reset Link';
            }
        }, 1000);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const input = form.querySelector('.auth-input');
        const email = input?.value?.trim();

        if (!email) {
            showToast('Please enter your email.', 'error');
            return;
        }

        const btn = form.querySelector('.auth-btn');

        // if already in cooldown, dont fire again
        if (resetCooldown > 0) return;

        setLoading(btn, true, 'Send Reset Link');

        try {
            const result = await callFunction('request-password-reset', { email });

            if (result.ok) {
                showToast(result.message, 'success');
            } else {
                showToast(result.message, 'error');
            }
            setLoading(btn, false, 'Send Reset Link');
            startResetCooldown(btn);
        } catch (err) {
            showToast('Something went wrong. Try again later.', 'error');
            setLoading(btn, false, 'Send Reset Link');
        }
    });
}

function initPasswordResetForm(email, code) {
    const card = document.querySelector('.auth-card');
    if (!card) return;

    const title = card.querySelector('.auth-title');
    const desc = card.querySelector('.auth-desc');
    const form = card.querySelector('.auth-form');

    if (title) title.textContent = 'New Password';
    if (desc) desc.textContent = 'Choose a strong password for your account.';

    // hide the "Remembered it?" link since we're resetting
    const authLinks = card.querySelector('.auth-links');
    if (authLinks) authLinks.style.display = 'none';
    const divider = card.querySelector('.auth-divider');
    if (divider) divider.style.display = 'none';

    if (form) {
        form.innerHTML = `
            <input type="password" class="auth-input" id="newPasswordInput" placeholder="new password" required>
            <input type="password" class="auth-input" id="confirmNewPasswordInput" placeholder="confirm new password" required>
            <button type="submit" class="auth-btn">Reset Password</button>
        `;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const newPassword = document.getElementById('newPasswordInput')?.value;
            const confirmNewPassword = document.getElementById('confirmNewPasswordInput')?.value;

            if (!newPassword || !confirmNewPassword) {
                showToast('Please fill in both fields.', 'error');
                return;
            }

            if (newPassword !== confirmNewPassword) {
                showToast('Passwords do not match.', 'error');
                return;
            }

            if (newPassword.length < 8) {
                showToast('Password must be at least 8 characters.', 'error');
                return;
            }

            const btn = form.querySelector('.auth-btn');
            setLoading(btn, true, 'Reset Password');

            try {
                const result = await callFunction('complete-password-reset', {
                    email, code, newPassword
                });

                if (result.ok) {
                    showToast(result.message, 'success');
                    setTimeout(() => { window.location.href = 'login.html'; }, 1500);
                } else {
                    showToast(result.message, 'error');
                    setLoading(btn, false, 'Reset Password');
                }
            } catch (err) {
                showToast('Reset failed. The link may have expired.', 'error');
                setLoading(btn, false, 'Reset Password');
            }
        });
    }
}
