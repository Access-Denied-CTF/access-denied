// static data for the correctora ai employee portal

export const EMPLOYEES = [
    { name: 'Diana Reeves', role: 'SuperAdmin', department: 'Executive', avatar_seed: 'diana-reeves' },
    { name: 'Marcus Chen', role: 'Admin', department: 'Engineering', avatar_seed: 'marcus-chen' },
    { name: 'Sarah Okonkwo', role: 'Lead Developer', department: 'Engineering', avatar_seed: 'sarah-okonkwo' },
    { name: 'James Park', role: 'Developer', department: 'Engineering', avatar_seed: 'james-park' },
    { name: 'Lena Volkov', role: 'Developer', department: 'Engineering', avatar_seed: 'lena-volkov' },
    { name: 'Tom Fischer', role: 'Support', department: 'Customer Success', avatar_seed: 'tom-fischer' },
    { name: 'Priya Sharma', role: 'QA Engineer', department: 'Quality', avatar_seed: 'priya-sharma' },
    { name: 'Alex Kim', role: 'Intern', department: 'Engineering', avatar_seed: 'alex-kim' }
];

export const TICKETS = [
    { subject: 'Grammar engine returns incorrect suggestions for passive voice', status: 'open', priority: 'high', description: 'Users report passive voice detection producing false positives in technical writing contexts.', assignee: 'Sarah Okonkwo' },
    { subject: 'API rate limiting not enforced for free-tier users', status: 'in-progress', priority: 'critical', description: 'Free tier users are exceeding rate limits without being throttled.', assignee: 'Marcus Chen' },
    { subject: 'Dashboard loading slowly for enterprise accounts', status: 'open', priority: 'medium', description: 'Enterprise customers with 50+ team members report 8-10 second load times.', assignee: 'James Park' },
    { subject: 'Spell check fails on multi-language documents', status: 'resolved', priority: 'medium', description: 'Documents mixing English and Spanish trigger incorrect corrections.', assignee: 'Lena Volkov' },
    { subject: 'Mobile app crashes on document upload', status: 'in-progress', priority: 'high', description: 'iOS 17 users experience crashes when uploading PDFs larger than 5MB.', assignee: 'Priya Sharma' },
    { subject: 'SSL certificate renewal reminder', status: 'resolved', priority: 'low', description: 'Quarterly reminder to verify SSL cert status for api.correctora.ai.', assignee: 'Tom Fischer' },
    { subject: 'New onboarding flow for team accounts', status: 'open', priority: 'low', description: 'Design and implement a guided setup wizard for new team administrators.', assignee: 'Alex Kim' }
];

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
