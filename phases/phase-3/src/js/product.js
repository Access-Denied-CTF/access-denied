// product detail + checkout page for phase-3
import { callFunction } from '../../../../src/js/appwrite.js';
import { showToast } from '../../../../src/js/toast.js';
import { requireAuth, escapeHtml, getProductImage, formatCurrency } from './store-utils.js';

// category-to-css-class mapping
const CATEGORY_CLASSES = {
    'predator': 'product-category-predator',
    'deep-dweller': 'product-category-deep-dweller',
    'bioluminescent': 'product-category-bioluminescent',
    'cephalopod': 'product-category-cephalopod',
    'crustacean': 'product-category-crustacean',
    'scavenger': 'product-category-scavenger',
    'cute': 'product-category-cute',
    'colorful': 'product-category-colorful',
    'reef': 'product-category-reef'
};

let currentProduct = null;
let currentBalance = 0;
let checkoutSessionId = null;
let justPurchased = false;
const tabId = crypto.randomUUID();

const CHECKOUT_STORAGE_KEY = 'abyss-checkout-tab';
const CHECKOUT_EXPIRY_MS = 120000; // 2 minutes

// stores checkout claim with timestamp for expiry detection
function claimCheckout() {
    try {
        localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify({ tabId, ts: Date.now() }));
    } catch (_) { /* storage not available */ }
}

// clears checkout claim from storage
function releaseCheckout() {
    try {
        localStorage.removeItem(CHECKOUT_STORAGE_KEY);
    } catch (_) { /* storage not available */ }
}

// checks if another tab has an active (non-expired) checkout claim
function hasActiveCheckoutClaim() {
    try {
        const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
        if (!raw) return false;
        const claim = JSON.parse(raw);
        if (claim.tabId === tabId) return false;
        if (Date.now() - claim.ts > CHECKOUT_EXPIRY_MS) {
            localStorage.removeItem(CHECKOUT_STORAGE_KEY);
            return false;
        }
        return true;
    } catch (_) {
        return false;
    }
}

// returns the css class for a product category badge
function getCategoryClass(category) {
    return CATEGORY_CLASSES[category] || 'product-category-deep-dweller';
}

// renders product details into the page
function renderProduct(product, wallet) {
    const container = document.getElementById('productContainer');
    const loader = document.getElementById('productLoader');
    if (!container) return;

    const imgEl = document.getElementById('productImg');
    const titleEl = document.getElementById('productTitle');
    const categoryEl = document.getElementById('productCategory');
    const depthTextEl = document.getElementById('productDepthText');
    const descEl = document.getElementById('productDesc');
    const priceEl = document.getElementById('purchasePrice');
    const balanceTextEl = document.getElementById('balanceText');
    const totalEl = document.getElementById('purchaseTotal');

    const imageUrl = getProductImage(product);

    imgEl.src = imageUrl;
    imgEl.alt = escapeHtml(product.name);
    titleEl.textContent = product.name;

    categoryEl.textContent = escapeHtml(product.category);
    categoryEl.className = 'product-category ' + getCategoryClass(product.category);

    depthTextEl.textContent = escapeHtml(product.depth_range);
    descEl.textContent = product.description || '';

    // spec grid
    const specPrice = document.getElementById('specPrice');
    const specDepth = document.getElementById('specDepth');
    const specCategory = document.getElementById('specCategory');
    if (specPrice) specPrice.textContent = formatCurrency(product.price_per_kg);
    if (specDepth) specDepth.textContent = product.depth_range || '--';
    if (specCategory) specCategory.textContent = product.category || '--';

    // availability badge
    const availEl = document.getElementById('productAvailability');
    if (availEl) {
        if (product.available === false) {
            availEl.classList.add('out-of-stock');
            availEl.querySelector('.availability-dot')?.classList.add('out');
            availEl.childNodes[1].textContent = ' Out of Stock';
        }
    }

    // visa card in purchase panel
    renderPurchaseVisa(wallet);

    priceEl.textContent = escapeHtml(String(product.price_per_kg)) + ' EGP / kg';
    balanceTextEl.textContent = 'Your Balance: ' + formatCurrency(wallet.balance);

    document.title = escapeHtml(product.name) + ' — Phantom Reef';

    updateTotalDisplay();

    if (loader) loader.style.display = 'none';
    container.style.display = '';
}

// renders the mini visa card in the purchase panel
function renderPurchaseVisa(wallet) {
    const numEl = document.getElementById('purchaseVisaNumber');
    const holderEl = document.getElementById('purchaseVisaHolder');
    if (!numEl || !holderEl) return;

    const lastFour = escapeHtml(wallet.card_last_four || '----');
    numEl.innerHTML = `&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; ${lastFour}`;
    holderEl.textContent = wallet.card_holder || '----';
}

// recalculates total cost and updates the display
function updateTotalDisplay() {
    const totalEl = document.getElementById('purchaseTotal');
    const warningEl = document.getElementById('balanceWarning');
    const buyBtn = document.getElementById('buyBtn');
    const qtyInput = document.getElementById('quantityInput');
    if (!totalEl || !currentProduct) return;

    const qty = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
    const total = currentProduct.price_per_kg * qty;

    totalEl.textContent = 'Total: ' + formatCurrency(total);

    if (justPurchased) {
        warningEl.style.display = 'none';
        justPurchased = false;
        return;
    }

    if (currentBalance < total) {
        warningEl.style.display = '';
        buyBtn.disabled = true;
    } else {
        warningEl.style.display = 'none';
        if (buyBtn.textContent === 'Buy Now') {
            buyBtn.disabled = false;
        }
    }
}

// disables the buy button with a reason message
function disableBuyButton(reason) {
    const buyBtn = document.getElementById('buyBtn');
    if (!buyBtn) return;
    buyBtn.disabled = true;
    buyBtn.textContent = reason;
}

// shows a result message in the purchase result area
function showPurchaseResult(message, isSuccess) {
    const resultEl = document.getElementById('purchaseResult');
    if (!resultEl) return;

    resultEl.textContent = message;
    resultEl.className = 'purchase-result ' + (isSuccess ? 'result-success' : 'result-error');
    resultEl.style.display = '';
}

// handles the full checkout + purchase flow
async function handlePurchase() {
    const buyBtn = document.getElementById('buyBtn');
    const qtyInput = document.getElementById('quantityInput');
    const resultEl = document.getElementById('purchaseResult');
    if (!buyBtn || !currentProduct) return;

    const qty = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
    const total = currentProduct.price_per_kg * qty;

    if (currentBalance < total) {
        showToast('Insufficient balance.', 'error');
        return;
    }

    resultEl.style.display = 'none';
    buyBtn.disabled = true;
    buyBtn.textContent = 'Processing...';

    // broadcast claim so other tabs disable
    try {
        const channel = new BroadcastChannel('abyss-checkout');
        channel.postMessage({ type: 'checkout-claim', tabId });
        channel.close();
    } catch (_) { /* broadcast not supported */ }

    // persist claim so new tabs also see it
    claimCheckout();

    try {
        // step 1: create checkout session
        const sessionResult = await callFunction('3-checkout-session', { action: 'create' });
        if (!sessionResult || !sessionResult.ok) {
            showToast(sessionResult?.message || 'Failed to create checkout session.', 'error');
            releaseCheckout();
            buyBtn.disabled = false;
            buyBtn.textContent = 'Buy Now';
            return;
        }

        checkoutSessionId = sessionResult.sessionId;

        // step 2: validate session
        const validateResult = await callFunction('3-checkout-session', {
            action: 'validate',
            sessionId: checkoutSessionId
        });

        if (!validateResult || !validateResult.ok || !validateResult.valid) {
            showToast('Session expired.', 'error');
            checkoutSessionId = null;
            releaseCheckout();
            buyBtn.disabled = false;
            buyBtn.textContent = 'Buy Now';
            return;
        }

        // step 3: purchase
        const purchaseResult = await callFunction('3-purchase-fish', {
            fishId: currentProduct.fish_id,
            quantity: qty,
            checkoutSession: checkoutSessionId
        });

        if (!purchaseResult || !purchaseResult.ok) {
            showToast(purchaseResult?.message || 'Purchase failed.', 'error');
            showPurchaseResult(purchaseResult?.message || 'Purchase failed.', false);
            releaseCheckout();
            buyBtn.disabled = false;
            buyBtn.textContent = 'Buy Now';
            return;
        }

        // success - refresh balance
        releaseCheckout();
        showToast(purchaseResult.message || 'Order placed successfully.', 'success');
        showPurchaseResult(purchaseResult.message || 'Order placed successfully.', true);

        try {
            const refreshed = await callFunction('3-get-store-info', {});
            if (refreshed && refreshed.ok && refreshed.wallet) {
                currentBalance = refreshed.wallet.balance;
                const balanceTextEl = document.getElementById('balanceText');
                if (balanceTextEl) {
                    balanceTextEl.textContent = 'Your Balance: ' + formatCurrency(currentBalance);
                }
            }
        } catch (_) { /* balance refresh is best-effort */ }

        buyBtn.disabled = false;
        buyBtn.textContent = 'Buy Now';
        justPurchased = true;
        updateTotalDisplay();

    } catch (err) {
        showToast(err.message || 'Purchase failed.', 'error');
        showPurchaseResult(err.message || 'An error occurred.', false);
        releaseCheckout();
        buyBtn.disabled = false;
        buyBtn.textContent = 'Buy Now';
    }
}

// enforces positive integers on the quantity input
function sanitizeQuantityInput(input) {
    let val = Math.floor(Number(input.value) || 1);
    if (val < 1) val = 1;
    input.value = val;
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
    setupMobileMenu();

    const user = await requireAuth();
    if (!user) return;

    const params = new URLSearchParams(window.location.search);
    const fishParam = params.get('fish');

    if (!fishParam) {
        window.location.href = 'index.html';
        return;
    }

    // setup broadcastchannel listener for anti-gui
    try {
        const channel = new BroadcastChannel('abyss-checkout');
        channel.onmessage = (e) => {
            if (e.data.type === 'checkout-claim' && e.data.tabId !== tabId) {
                disableBuyButton('Session taken over by another tab.');
            }
        };
    } catch (_) { /* broadcast not supported */ }

    // check if another tab has an active checkout claim (with expiry)
    if (hasActiveCheckoutClaim()) {
        disableBuyButton('Session taken over by another tab.');
    }

    try {
        const result = await callFunction('3-get-store-info', {});

        if (!result || !result.ok) {
            showToast(result?.message || 'Failed to load store.', 'error');
            setTimeout(() => { window.location.href = 'index.html'; }, 1500);
            return;
        }

        const products = result.products || [];
        const product = products.find(p => p.fish_id === fishParam);

        if (!product) {
            showToast('Product not found.', 'error');
            setTimeout(() => { window.location.href = 'index.html'; }, 1500);
            return;
        }

        currentProduct = product;
        currentBalance = result.wallet ? result.wallet.balance : 0;

        renderProduct(product, result.wallet || { balance: 0 });

        // quantity input listener
        const qtyInput = document.getElementById('quantityInput');
        if (qtyInput) {
            qtyInput.addEventListener('input', () => {
                sanitizeQuantityInput(qtyInput);
                updateTotalDisplay();
            });

            qtyInput.addEventListener('change', () => {
                sanitizeQuantityInput(qtyInput);
                updateTotalDisplay();
            });
        }

        // buy button listener
        const buyBtn = document.getElementById('buyBtn');
        if (buyBtn) {
            buyBtn.addEventListener('click', handlePurchase);
        }

    } catch (err) {
        showToast('Could not connect to store.', 'error');
        setTimeout(() => { window.location.href = 'index.html'; }, 1500);
    }
});
