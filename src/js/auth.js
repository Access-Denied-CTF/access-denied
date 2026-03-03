document.addEventListener('DOMContentLoaded', () => {
    // Only run this script if we're on the signup page
    const signupForm = document.getElementById('signupForm');
    const passwordInput = document.getElementById('passwordInput');
    const confirmPasswordInput = document.getElementById('confirmPasswordInput');
    const strengthMeter = document.getElementById('strengthMeter');
    const strengthText = document.getElementById('strengthText');
    const passwordError = document.getElementById('passwordError');

    if (!signupForm || !passwordInput || !confirmPasswordInput) return;

    // Password strength logic
    passwordInput.addEventListener('input', () => {
        const val = passwordInput.value;
        let score = 0;

        // Reset classes
        strengthMeter.className = 'strength-meter';

        if (val.length === 0) {
            strengthText.textContent = 'Strength';
            return;
        }

        // Evaluate strength
        if (val.length > 5) score++; // Length > 5
        if (val.length > 10) score++; // Length > 10
        if (/[A-Z]/.test(val)) score++; // Has uppercase
        if (/[0-9]/.test(val)) score++; // Has number
        if (/[^A-Za-z0-9]/.test(val)) score++; // Has special char

        // Cap score at 4
        if (score > 4) score = 4;
        if (score === 0 && val.length > 0) score = 1;

        // Apply corresponding class and text
        strengthMeter.classList.add(`strength-${score}`);

        switch (score) {
            case 1:
                strengthText.textContent = 'Weak';
                break;
            case 2:
                strengthText.textContent = 'Fair';
                break;
            case 3:
                strengthText.textContent = 'Good';
                break;
            case 4:
                strengthText.textContent = 'Strong';
                break;
            default:
                strengthText.textContent = 'Weak';
        }

        // If user changed password, re-check match if confirm field is not empty
        validatePasswords();
    });

    // Confirm password logic
    confirmPasswordInput.addEventListener('input', validatePasswords);

    function validatePasswords() {
        const pass = passwordInput.value;
        const confirm = confirmPasswordInput.value;

        if (confirm.length === 0) {
            passwordError.style.display = 'none';
            passwordError.className = 'error-text';
            confirmPasswordInput.classList.remove('error');
            return true;
        }

        if (pass !== confirm) {
            passwordError.style.display = 'block';
            passwordError.textContent = 'Passwords do not match';
            passwordError.className = 'error-text';
            confirmPasswordInput.classList.add('error');
            return false;
        } else {
            passwordError.style.display = 'block';
            passwordError.textContent = 'Passwords match \u2713';
            passwordError.className = 'match-text';
            confirmPasswordInput.classList.remove('error');
            return true;
        }
    }

    // form submission is handled by auth-flow.js now
    // this file only does the visual strength meter + match check
});
