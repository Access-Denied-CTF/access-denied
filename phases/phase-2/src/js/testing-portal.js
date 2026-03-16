// builds the testing notice card shown on the dashboard
export function buildProtectedAccessCard() {
    return `
        <div class="portal-card api-key-card">
            <div class="portal-card-header">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                <h3>Testing Notice</h3>
                <span class="badge-super">Testing</span>
            </div>
            <div class="portal-card-body">
                <p class="api-key-desc">Use this page to check the layout, sections, and navigation. Hidden challenge parts are not shown on this branch.</p>
            </div>
        </div>
    `;
}
