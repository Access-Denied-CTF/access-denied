// phase-3 store landing page - catalog, filters, search, banners, stats
import { callFunction } from '../../../../src/js/appwrite.js';
import { showToast } from '../../../../src/js/toast.js';
import { requireAuth, escapeHtml, getProductImage, formatCurrency } from './store-utils.js';

// category-to-css-class mapping
const CATEGORY_CLASSES = {
    'predator': 'store-category-predator',
    'deep-dweller': 'store-category-deep-dweller',
    'bioluminescent': 'store-category-bioluminescent',
    'cephalopod': 'store-category-cephalopod',
    'crustacean': 'store-category-crustacean',
    'scavenger': 'store-category-scavenger'
};

let activeFilter = 'all';
let searchTerm = '';

// returns the css class for a product category badge
function getCategoryClass(category) {
    return CATEGORY_CLASSES[category] || 'store-category-deep-dweller';
}

// populates the stats in the hero bar
function renderStats(products, wallet, orders) {
    const speciesEl = document.getElementById('statSpecies');
    const balanceEl = document.getElementById('statBalance');
    const ordersEl = document.getElementById('statOrders');

    if (speciesEl) speciesEl.textContent = products.length;
    if (balanceEl) balanceEl.textContent = formatCurrency(wallet?.balance ?? 0);
    if (ordersEl) ordersEl.textContent = orders?.length ?? 0;
}

// builds category filter pills from product data
function renderFilters(products) {
    const container = document.getElementById('categoryFilters');
    if (!container) return;

    const categories = [...new Set(products.map(p => p.category))].sort();

    categories.forEach(cat => {
        const pill = document.createElement('button');
        pill.className = 'store-filter-pill';
        pill.dataset.category = cat;
        pill.textContent = cat.replace('-', ' ');
        pill.addEventListener('click', () => setFilter(cat));
        container.appendChild(pill);
    });

    container.querySelector('[data-category="all"]')?.addEventListener('click', () => setFilter('all'));
}

// applies category filter + search to the product grid
function applyFilters() {
    const term = searchTerm.toLowerCase();
    let visibleCount = 0;

    document.querySelectorAll('.store-product-card').forEach(card => {
        const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
        const name = (card.dataset.name || '').toLowerCase();
        const matchesSearch = !term || name.includes(term);

        if (matchesCategory && matchesSearch) {
            card.classList.remove('filter-hidden');
            visibleCount++;
        } else {
            card.classList.add('filter-hidden');
        }
    });

    const countEl = document.getElementById('catalogCount');
    if (countEl) countEl.textContent = visibleCount + ' species';

    const noResults = document.getElementById('noResults');
    const grid = document.getElementById('productGrid');
    if (noResults && grid) {
        noResults.style.display = visibleCount === 0 ? '' : 'none';
        grid.style.display = visibleCount === 0 ? 'none' : '';
    }
}

// sets the active category filter
function setFilter(category) {
    activeFilter = category;

    document.querySelectorAll('.store-filter-pill').forEach(pill => {
        pill.classList.toggle('active', pill.dataset.category === category);
    });

    applyFilters();
}

// renders product cards into the grid
function renderProducts(products) {
    const grid = document.getElementById('productGrid');
    const loader = document.getElementById('catalogLoader');
    const countEl = document.getElementById('catalogCount');
    if (!grid) return;

    grid.innerHTML = '';

    const sorted = [...products].sort((a, b) =>
        a.name.localeCompare(b.name)
    );

    sorted.forEach(product => {
        const name = escapeHtml(product.name);
        const category = escapeHtml(product.category);
        const categoryClass = getCategoryClass(product.category);
        const price = escapeHtml(String(product.price_per_kg));
        const depth = escapeHtml(product.depth_range);
        const fishId = encodeURIComponent(product.fish_id);
        const imageUrl = getProductImage(product);
        const isAvailable = product.available !== false;

        const card = document.createElement('div');
        card.className = 'store-product-card' + (isAvailable ? '' : ' unavailable');
        card.dataset.category = product.category;
        card.dataset.name = product.name.toLowerCase();

        card.innerHTML = `
            <div class="store-product-img">
                <img src="${imageUrl}" alt="${name}" loading="lazy">
            </div>
            <span class="store-product-name">${name}</span>
            <span class="store-product-category ${categoryClass}">${category}</span>
            <span class="store-product-price">${price} EGP / kg</span>
            <span class="store-product-depth">${depth}</span>
            <a href="product.html?fish=${fishId}" class="store-product-btn">${isAvailable ? 'View Details' : 'Unavailable'}</a>
        `;

        grid.appendChild(card);
    });

    if (loader) loader.style.display = 'none';
    grid.style.display = '';

    if (countEl) {
        countEl.textContent = sorted.length + ' species';
    }
}

// wires up the search input
function setupSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    input.addEventListener('input', () => {
        searchTerm = input.value.trim();
        applyFilters();
    });
}

// wires up the promo banners (flash sale, new arrivals, free delivery)
function setupPromos() {
    const section = document.getElementById('promoSection');
    if (!section) return;

    const promoMap = {
        'store-promo-red': 'predator',
        'store-promo-blue': 'all',
        'store-promo-green': 'all'
    };

    section.querySelectorAll('.store-promo').forEach(promo => {
        const cls = [...promo.classList].find(c => promoMap[c]);
        if (!cls) return;
        promo.addEventListener('click', () => {
            setFilter(promoMap[cls]);
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// wires up the category banners to act as filter shortcuts
function setupBanners() {
    const section = document.getElementById('bannerSection');
    if (!section) return;

    section.style.display = '';

    section.querySelectorAll('.store-banner').forEach(banner => {
        banner.addEventListener('click', () => {
            const cls = [...banner.classList].find(c => c.startsWith('store-banner-') && c !== 'store-banner');
            if (!cls) return;
            const category = cls.replace('store-banner-', '');
            setFilter(category);
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        });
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
    setupMobileMenu();
    setupSearch();

    const user = await requireAuth();
    if (!user) return;

    try {
        const result = await callFunction('3-get-store-info', {});

        if (!result || !result.ok) {
            showToast(result?.message || 'Failed to load store.', 'error');
            return;
        }

        const products = result.products || [];

        renderProducts(products);
        renderFilters(products);
        renderStats(products, result.wallet, result.orders);
        setupBanners();
        setupPromos();

    } catch {
        showToast('Could not connect to store.', 'error');
    }
});
