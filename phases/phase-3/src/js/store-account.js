// phase-3 account page - wallet, recharge, purchase history, progress
import { callFunction } from '../../../../src/js/appwrite.js';
import { showToast } from '../../../../src/js/toast.js';
import { requireAuth, escapeHtml, getProductImage, formatCurrency } from './store-utils.js';
import { enforceTestingPhaseAccess } from '../../../src/js/testing-scope.js';

const phaseEnabled = enforceTestingPhaseAccess(3);

// renders the visa card details from wallet data
function renderVisaCard(wallet) {
    const numberEl = document.getElementById('visaNumber');
    const holderEl = document.getElementById('visaHolder');
    if (!numberEl || !holderEl) return;

    const lastFour = escapeHtml(wallet.card_last_four || '----');
    numberEl.innerHTML = `&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; ${lastFour}`;
    holderEl.textContent = wallet.card_holder || '----';
}

// renders balance amount on the balance card
function renderBalance(balance) {
    const amountEl = document.getElementById('balanceAmount');
    if (amountEl) amountEl.textContent = formatCurrency(balance);
}

// renders progress based on distinct fish types in orders
function renderProgress(orders) {
    const labelEl = document.getElementById('progressLabel');
    const barEl = document.getElementById('progressBar');
    if (!labelEl || !barEl) return;

    const distinctTypes = new Set();
    (orders || []).forEach(order => {
        if (order.fish_id) distinctTypes.add(order.fish_id);
    });

    const count = distinctTypes.size;
    const target = 8;
    const pct = Math.min(100, Math.round((count / target) * 100));

    labelEl.textContent = `${count} / ${target} fish types purchased`;
    barEl.style.width = pct + '%';
}

// renders the purchase history list
function renderHistory(orders, products) {
    const loaderEl = document.getElementById('historyLoader');
    const listEl = document.getElementById('historyList');
    const emptyEl = document.getElementById('historyEmpty');
    if (!listEl) return;

    if (loaderEl) loaderEl.style.display = 'none';

    if (!orders || orders.length === 0) {
        if (emptyEl) emptyEl.style.display = '';
        return;
    }

    // build fish_id → product lookup for image resolution
    const productMap = {};
    (products || []).forEach(p => { if (p.fish_id) productMap[p.fish_id] = p; });

    listEl.innerHTML = '';

    const sorted = [...orders].sort((a, b) => {
        const aTime = a.$createdAt || a.created_at || 0;
        const bTime = b.$createdAt || b.created_at || 0;
        return bTime > aTime ? 1 : bTime < aTime ? -1 : 0;
    });

    sorted.forEach(order => {
        const name = escapeHtml(order.fish_name || 'Unknown');
        const qty = order.quantity || 0;
        const cost = order.total_cost || 0;
        const product = productMap[order.fish_id] || null;
        const imgUrl = getProductImage(product || { name: order.fish_name });

        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
            <div class="history-avatar">
                <img src="${imgUrl}" alt="${name}" loading="lazy">
            </div>
            <div class="history-details">
                <span class="history-fish-name">${name}</span>
                <span class="history-quantity">${qty} kg</span>
            </div>
            <span class="history-cost">${formatCurrency(cost)}</span>
        `;
        listEl.appendChild(item);
    });

    listEl.style.display = '';
}

// handles the recharge button click - always fails by design
async function handleRecharge() {
    const btn = document.getElementById('rechargeBtn');
    const input = document.getElementById('rechargeAmount');
    if (!btn || !input) return;

    const amount = Math.floor(Number(input.value) || 0);
    if (amount < 1) {
        showToast('Enter a valid amount.', 'error');
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Processing...';

    try {
        const result = await callFunction('3-recharge-balance', { amount });
        showToast(result?.message || 'Recharge failed.', 'error');
    } catch {
        showToast('Recharge failed.', 'error');
    }

    btn.disabled = false;
    btn.textContent = 'Recharge';
}

// wires up preset amount buttons
function setupPresets() {
    const presets = document.getElementById('rechargePresets');
    const input = document.getElementById('rechargeAmount');
    if (!presets || !input) return;

    presets.querySelectorAll('.recharge-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            presets.querySelectorAll('.recharge-preset').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            input.value = btn.dataset.amount;
        });
    });

    input.addEventListener('input', () => {
        presets.querySelectorAll('.recharge-preset').forEach(b => b.classList.remove('selected'));
    });
}

// wires up the mobile hamburger toggle
function setupMobileMenu() {
    const toggle = document.getElementById('mobileToggle');
    const menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        menu.classList.toggle('open');
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('open');
        });
    });
}

// main init
document.addEventListener('DOMContentLoaded', async () => {
    if (!phaseEnabled) return;

    setupMobileMenu();
    setupPresets();

    const user = await requireAuth();
    if (!user) return;

    try {
        const result = await callFunction('3-get-store-info', {});

        if (!result || !result.ok) {
            showToast(result?.message || 'Failed to load account.', 'error');
            return;
        }

        const wallet = result.wallet || { balance: 0, card_last_four: '----', card_holder: '----' };
        const orders = result.orders || [];

        renderBalance(wallet.balance);
        renderVisaCard(wallet);
        renderProgress(orders);
        renderHistory(orders, result.products || []);

        const loaderEl = document.getElementById('accountLoader');
        const containerEl = document.getElementById('accountContainer');
        if (loaderEl) loaderEl.style.display = 'none';
        if (containerEl) containerEl.style.display = '';

        // recharge button
        const rechargeBtn = document.getElementById('rechargeBtn');
        if (rechargeBtn) {
            rechargeBtn.addEventListener('click', handleRecharge);
        }

        // enter key on recharge input
        const rechargeInput = document.getElementById('rechargeAmount');
        if (rechargeInput) {
            rechargeInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') rechargeBtn?.click();
            });
        }

    } catch {
        showToast('Could not connect to store.', 'error');
    }
});
