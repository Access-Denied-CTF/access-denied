// normalizes any backend role into the qa-safe portal role
export function getVisiblePortalRole() {
    return 'employee';
}

// builds the protected access card shown during qa
export function buildProtectedAccessCard() {
    return `
        <div class="portal-card api-key-card">
            <div class="portal-card-header">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <h3>Protected Integrations</h3>
                <span class="badge-super">QA Safe</span>
            </div>
            <div class="portal-card-body">
                <p class="api-key-desc">Privileged provider settings stay masked on this branch. Use this screen to validate layout, navigation, and responsive behavior only.</p>
                <div class="api-key-row">
                    <code class="api-key-value">withheld on testing branch</code>
                </div>
            </div>
        </div>
    `;
}
