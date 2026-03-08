// employees and tickets are fetched from the backend

export const RELEASES = [
    { version: 'v3.4.2', date: 'Feb 28, 2026', description: 'Improved passive voice detection accuracy by 12%.' },
    { version: 'v3.4.1', date: 'Feb 15, 2026', description: 'Fixed memory leak in real-time grammar checking engine.' },
    { version: 'v3.4.0', date: 'Jan 30, 2026', description: 'Added support for 8 new languages including Arabic and Hindi.' },
    { version: 'v3.3.5', date: 'Jan 10, 2026', description: 'Security patch for API authentication module.' }
];

export const STATUS = {
    uptime: '99.97%',
    responseTime: '42ms',
    activeUsers: '28,451',
    lastCheck: '2 minutes ago'
};

export const ERRORS = [
    { timestamp: 'Mar 06, 10:42 AM', level: 'error', service: 'grammar-engine', message: 'Model inference timeout after 30s — request dropped', count: 23 },
    { timestamp: 'Mar 06, 09:15 AM', level: 'warning', service: 'api-gateway', message: 'Rate limit threshold reached for free-tier pool (85%)', count: 7 },
    { timestamp: 'Mar 05, 11:58 PM', level: 'error', service: 'auth-service', message: 'OAuth token refresh failed — upstream provider 503', count: 4 },
    { timestamp: 'Mar 05, 06:30 PM', level: 'warning', service: 'grammar-engine', message: 'Fallback model activated — primary model memory threshold exceeded', count: 12 },
    { timestamp: 'Mar 05, 02:12 PM', level: 'error', service: 'document-parser', message: 'PDF extraction failed — unsupported encoding (CP-1256)', count: 1 },
    { timestamp: 'Mar 04, 09:45 AM', level: 'warning', service: 'api-gateway', message: 'SSL handshake latency spike detected (avg 340ms)', count: 3 }
];
