// correctora employee portal - main dashboard logic
import { requireAuth, escapeHtml, getEmployeeAvatar } from './correctora-utils.js';
import { callFunction, databases } from '../../../../src/js/appwrite.js';
import { showToast } from '../../../../src/js/toast.js';
import { RELEASES, STATUS, ERRORS } from './portal-data.js';

const PHASE_TWO_DB = 'PhaseTwo';

// portal state
let currentSection = 'overview';
let currentRole = 'employee';
let employees = [];
let tickets = [];

// fetches employees and tickets from the backend
async function loadPortalData() {
    const [empRes, ticketRes] = await Promise.all([
        databases.listDocuments(PHASE_TWO_DB, 'employees'),
        databases.listDocuments(PHASE_TWO_DB, 'support-tickets')
    ]);
    employees = empRes.documents;
    tickets = ticketRes.documents;
}

document.addEventListener('DOMContentLoaded', async () => {
    const user = await requireAuth();
    if (!user) return;

    let roleData;
    try {
        [roleData] = await Promise.all([
            callFunction('2-get-employee-role', {}),
            loadPortalData()
        ]);
    } catch {
        showToast('Failed to load portal data.', 'error');
        return;
    }

    if (!roleData.ok) {
        showToast(roleData.message || 'Portal access denied.', 'error');
        return;
    }

    currentRole = roleData.role;
    updateRoleBadge(currentRole);
    renderSection('overview');
    setupSidebar();

    document.getElementById('portalLoader').style.display = 'none';
    document.getElementById('portalContent').style.display = '';
});

// updates the role badge in the nav
function updateRoleBadge(role) {
    const badge = document.getElementById('portalUserRole');
    if (!badge) return;
    badge.textContent = role;
    badge.className = `portal-user-role ${role === 'supervisor' ? 'role-super' : 'role-employee'}`;
}

// sets up sidebar navigation between sections
function setupSidebar() {
    const items = document.querySelectorAll('.portal-sidebar-item');
    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            if (!section || section === currentSection) return;

            items.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            syncMobileTabs(section);
            currentSection = section;
            renderSection(section);
        });
    });

    const tabs = document.querySelectorAll('.portal-mobile-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const section = tab.dataset.section;
            if (!section || section === currentSection) return;

            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            syncSidebarItems(section);
            currentSection = section;
            renderSection(section);
        });
    });
}

function syncMobileTabs(section) {
    document.querySelectorAll('.portal-mobile-tab').forEach(t => {
        t.classList.toggle('active', t.dataset.section === section);
    });
}

function syncSidebarItems(section) {
    document.querySelectorAll('.portal-sidebar-item').forEach(i => {
        i.classList.toggle('active', i.dataset.section === section);
    });
}

// renders the active section content
function renderSection(section) {
    const container = document.getElementById('portalContent');
    container.innerHTML = '';

    switch (section) {
        case 'overview':
            renderOverview(container);
            break;
        case 'tickets':
            renderTickets(container);
            break;
        case 'team':
            renderTeam(container);
            break;
    }
}

// renders the overview section with status, releases, errors, and superadmin panels
function renderOverview(container) {
    container.innerHTML = `
        <h2 class="portal-page-title">Overview</h2>
        <div class="portal-cards-grid">
            ${buildStatusCard()}
            ${buildReleasesCard()}
        </div>
        ${buildErrorsCard()}
        ${currentRole === 'supervisor' ? buildApiKeyCard() : ''}
    `;

    if (currentRole === 'supervisor') {
        setupApiKeyReveal();
    }
}

// builds the site status card html
function buildStatusCard() {
    return `
        <div class="portal-card">
            <div class="portal-card-header">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                </svg>
                <h3>System Status</h3>
                <span class="status-badge status-online">Operational</span>
            </div>
            <div class="portal-card-body">
                <div class="status-grid">
                    <div class="status-item">
                        <span class="status-label">Uptime</span>
                        <span class="status-value">${escapeHtml(STATUS.uptime)}</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Response Time</span>
                        <span class="status-value">${escapeHtml(STATUS.responseTime)}</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Active Users</span>
                        <span class="status-value">${escapeHtml(STATUS.activeUsers)}</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Last Check</span>
                        <span class="status-value">${escapeHtml(STATUS.lastCheck)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// builds the releases/changelog card html
function buildReleasesCard() {
    const releasesHtml = RELEASES.map(r => `
        <div class="release-item">
            <div class="release-header">
                <span class="release-version">${escapeHtml(r.version)}</span>
                <span class="release-date">${escapeHtml(r.date)}</span>
            </div>
            <p class="release-desc">${escapeHtml(r.description)}</p>
        </div>
    `).join('');

    return `
        <div class="portal-card">
            <div class="portal-card-header">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="16 18 22 12 16 6"></polyline>
                    <polyline points="8 6 2 12 8 18"></polyline>
                </svg>
                <h3>Latest Releases</h3>
            </div>
            <div class="portal-card-body">
                <div class="releases-list">${releasesHtml}</div>
            </div>
        </div>
    `;
}

// builds the recent errors card html
function buildErrorsCard() {
    const errorsHtml = ERRORS.map(e => `
        <div class="error-item error-level-${escapeHtml(e.level)}">
            <div class="error-header">
                <span class="error-level">${escapeHtml(e.level)}</span>
                <span class="error-service">${escapeHtml(e.service)}</span>
                <span class="error-time">${escapeHtml(e.timestamp)}</span>
            </div>
            <p class="error-message">${escapeHtml(e.message)}</p>
            ${e.count > 1 ? `<span class="error-count">${e.count} occurrences</span>` : ''}
        </div>
    `).join('');

    return `
        <div class="portal-card errors-card">
            <div class="portal-card-header">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                <h3>Recent Errors</h3>
                <span class="error-total">${ERRORS.length} entries</span>
            </div>
            <div class="portal-card-body">
                <div class="errors-list">${errorsHtml}</div>
            </div>
        </div>
    `;
}

// builds the api key card (supervisor only)
function buildApiKeyCard() {
    return `
        <div class="portal-card api-key-card">
            <div class="portal-card-header">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                </svg>
                <h3>AI Provider API</h3>
                <span class="badge-super">Supervisor</span>
            </div>
            <div class="portal-card-body">
                <p class="api-key-desc">Your organization's API key for the Correctora AI grammar engine.</p>
                <div class="api-key-row">
                    <code class="api-key-value" id="apiKeyValue">&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</code>
                    <button class="api-key-eye" id="revealApiKey" title="Reveal API Key">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// attaches click handler to the api key reveal button
function setupApiKeyReveal() {
    const btn = document.getElementById('revealApiKey');
    if (!btn) return;

    btn.addEventListener('click', async () => {
        btn.disabled = true;
        try {
            const result = await callFunction('2-get-api-key', {});
            if (result.ok && result.apiKey) {
                const display = document.getElementById('apiKeyValue');
                display.textContent = result.apiKey;
                display.classList.add('api-key-revealed');
                btn.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                `;
            } else {
                showToast(result.message || 'Failed to retrieve API key.', 'error');
            }
        } catch {
            showToast('Failed to retrieve API key.', 'error');
        }
        btn.disabled = false;
    });
}

// renders the support tickets section
function renderTickets(container) {
    const ticketsHtml = tickets.map(t => `
        <div class="ticket-card">
            <div class="ticket-header">
                <span class="ticket-priority priority-${escapeHtml(t.priority)}">${escapeHtml(t.priority)}</span>
                <span class="ticket-status status-${escapeHtml(t.status)}">${escapeHtml(t.status)}</span>
            </div>
            <h4 class="ticket-subject">${escapeHtml(t.subject)}</h4>
            <p class="ticket-desc">${escapeHtml(t.description)}</p>
            <div class="ticket-footer">
                <span class="ticket-assignee">
                    <img src="${getEmployeeAvatar(t.assignee, 20)}" alt="" class="ticket-avatar">
                    ${escapeHtml(t.assignee)}
                </span>
                <div class="ticket-actions">
                    <button class="ticket-btn ticket-close-btn" data-ticket="${escapeHtml(t.subject)}">Close</button>
                    <button class="ticket-btn ticket-resolve-btn" data-ticket="${escapeHtml(t.subject)}">Resolve</button>
                </div>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <h2 class="portal-page-title">Support Tickets</h2>
        <div class="tickets-list">${ticketsHtml}</div>
    `;

    container.querySelectorAll('.ticket-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast('You\'re not authorized for technical support.', 'error');
        });
    });
}

// renders the team section with employee list
function renderTeam(container) {
    const teamHtml = employees.map(emp => `
        <div class="employee-card">
            <img src="${getEmployeeAvatar(emp.avatar_seed, 48)}" alt="" class="employee-avatar">
            <div class="employee-info">
                <span class="employee-name">${escapeHtml(emp.name)}</span>
                <span class="employee-role">${escapeHtml(emp.role)}</span>
            </div>
            <span class="employee-dept">${escapeHtml(emp.department)}</span>
        </div>
    `).join('');

    container.innerHTML = `
        <h2 class="portal-page-title">Team Members</h2>
        <div class="team-grid">${teamHtml}</div>
    `;
}
