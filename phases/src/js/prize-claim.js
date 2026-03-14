// prize claim form handler - validates token and submits claim
import { account, callFunction } from '../../../src/js/appwrite.js';
import { showToast } from '../../../src/js/toast.js';

// checks auth and returns user or redirects
async function requireAuth() {
    try {
        return await account.get();
    } catch {
        window.location.href = '../login.html';
        return null;
    }
}

// updates the domain availability check link
function updateCheckLink() {
    const name = document.getElementById('domainName').value.trim().toLowerCase();
    const tld = document.getElementById('domainTld').value;
    const link = document.getElementById('domainCheck');
    if (!link) return;

    if (name.length >= 2) {
        link.href = `https://www.namecheap.com/domains/registration/results/?domain=${encodeURIComponent(name)}.${tld}`;
        link.style.display = '';
    } else {
        link.style.display = 'none';
    }
}

// main init
document.addEventListener('DOMContentLoaded', async () => {
    const user = await requireAuth();
    if (!user) return;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    const loader = document.getElementById('claimLoader');
    const form = document.getElementById('claimForm');
    const successEl = document.getElementById('claimSuccess');
    const errorEl = document.getElementById('claimError');
    const errorMsg = document.getElementById('claimErrorMsg');

    if (!token || token.length < 32) {
        loader.style.display = 'none';
        errorEl.style.display = '';
        return;
    }

    // verify token is valid by calling submit with a dry-run check
    // we can show the form immediately since submit will validate
    loader.style.display = 'none';
    form.style.display = '';

    // wire up domain check link
    const domainInput = document.getElementById('domainName');
    const tldSelect = document.getElementById('domainTld');
    domainInput.addEventListener('input', updateCheckLink);
    tldSelect.addEventListener('change', updateCheckLink);
    updateCheckLink();

    // wire up contact type toggle
    let contactType = 'vodafone_cash';
    document.querySelectorAll('.contact-option').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.contact-option').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            contactType = btn.dataset.type;
            const input = document.getElementById('contactValue');
            const hint = document.getElementById('contactHint');
            if (contactType === 'vodafone_cash') {
                input.placeholder = '01XXXXXXXXX';
                if (hint) hint.textContent = 'Enter your Vodafone Cash number. If you don\'t have Vodafone Cash, choose "Phone Number" and we\'ll arrange another way.';
            } else {
                input.placeholder = '01XXXXXXXXX';
                if (hint) hint.textContent = 'Enter your phone number and we\'ll contact you to arrange the transfer.';
            }
        });
    });

    // handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('submitBtn');
        const domainName = domainInput.value.trim().toLowerCase();
        const domainTld = tldSelect.value;
        const personalEmail = document.getElementById('personalEmail').value.trim();
        const contactValue = document.getElementById('contactValue').value.trim();

        if (!domainName || domainName.length < 2) {
            showToast('Enter a valid domain name.', 'error');
            return;
        }

        if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(domainName)) {
            showToast('Domain name can only have lowercase letters, numbers, and hyphens.', 'error');
            return;
        }

        if (!personalEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail)) {
            showToast('Enter a valid email address.', 'error');
            return;
        }

        if (!contactValue || contactValue.length < 8) {
            showToast('Enter a valid phone number.', 'error');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        try {
            const result = await callFunction('3-submit-prize-claim', {
                token,
                domain_name: domainName,
                domain_tld: domainTld,
                personal_email: personalEmail,
                contact_type: contactType,
                contact_value: contactValue
            });

            if (result && result.ok) {
                form.style.display = 'none';
                successEl.style.display = '';
                showToast('Prize claim submitted!', 'success');
            } else {
                showToast(result?.message || 'Submission failed.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Submit Claim';

                if (result?.message?.includes('already submitted')) {
                    form.style.display = 'none';
                    errorMsg.textContent = 'You have already submitted your prize claim. Check your email for updates.';
                    errorEl.querySelector('h2').textContent = 'Already Submitted';
                    errorEl.style.display = '';
                }
            }
        } catch {
            showToast('Submission failed. Try again.', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Claim';
        }
    });
});
