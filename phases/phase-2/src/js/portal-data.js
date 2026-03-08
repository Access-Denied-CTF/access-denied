// static data for the correctora ai employee portal

export const EMPLOYEES = [
    { name: 'Diana Reeves', role: 'Supervisor', department: 'Executive', avatar_seed: 'diana-reeves' },
    { name: 'Marcus Chen', role: 'Admin', department: 'Engineering', avatar_seed: 'marcus-chen' },
    { name: 'Sarah Okonkwo', role: 'Lead Developer', department: 'Engineering', avatar_seed: 'sarah-okonkwo' },
    { name: 'James Park', role: 'Developer', department: 'Engineering', avatar_seed: 'james-park' },
    { name: 'Lena Volkov', role: 'Developer', department: 'Engineering', avatar_seed: 'lena-volkov' },
    { name: 'Tom Fischer', role: 'Support Lead', department: 'Customer Success', avatar_seed: 'tom-fischer' },
    { name: 'Priya Sharma', role: 'QA Engineer', department: 'Quality', avatar_seed: 'priya-sharma' },
    { name: 'Alex Kim', role: 'Intern', department: 'Engineering', avatar_seed: 'alex-kim' },
    { name: 'Nadia Petrova', role: 'DevOps Engineer', department: 'Infrastructure', avatar_seed: 'nadia-petrova' },
    { name: 'Carlos Ramirez', role: 'Security Analyst', department: 'Security', avatar_seed: 'carlos-ramirez' },
    { name: 'Yuki Tanaka', role: 'Data Analyst', department: 'Analytics', avatar_seed: 'yuki-tanaka' },
    { name: 'Omar Hassan', role: 'Technical Writer', department: 'Documentation', avatar_seed: 'omar-hassan' },
    { name: 'Emily Larson', role: 'Product Manager', department: 'Product', avatar_seed: 'emily-larson' },
    { name: 'Raj Patel', role: 'Backend Developer', department: 'Engineering', avatar_seed: 'raj-patel' },
    { name: 'Sophie Brennan', role: 'UI/UX Designer', department: 'Design', avatar_seed: 'sophie-brennan' },
    { name: 'Daniel Kwon', role: 'SRE', department: 'Infrastructure', avatar_seed: 'daniel-kwon' },
    { name: 'Fatima Al-Rashid', role: 'ML Engineer', department: 'AI Research', avatar_seed: 'fatima-alrashid' },
    { name: 'Henrik Johansson', role: 'Support', department: 'Customer Success', avatar_seed: 'henrik-johansson' },
    { name: 'Mia Torres', role: 'Frontend Developer', department: 'Engineering', avatar_seed: 'mia-torres' },
    { name: 'Leo Andersen', role: 'Database Admin', department: 'Infrastructure', avatar_seed: 'leo-andersen' }
];

export const TICKETS = [
    { subject: 'Grammar engine returns incorrect suggestions for passive voice', status: 'open', priority: 'high', description: 'Users report passive voice detection producing false positives in technical writing contexts.', assignee: 'Sarah Okonkwo' },
    { subject: 'API rate limiting not enforced for free-tier users', status: 'in-progress', priority: 'critical', description: 'Free tier users are exceeding rate limits without being throttled.', assignee: 'Marcus Chen' },
    { subject: 'Dashboard loading slowly for enterprise accounts', status: 'open', priority: 'medium', description: 'Enterprise customers with 50+ team members report 8-10 second load times.', assignee: 'James Park' },
    { subject: 'Spell check fails on multi-language documents', status: 'resolved', priority: 'medium', description: 'Documents mixing English and Spanish trigger incorrect corrections.', assignee: 'Lena Volkov' },
    { subject: 'Mobile app crashes on document upload', status: 'in-progress', priority: 'high', description: 'iOS 17 users experience crashes when uploading PDFs larger than 5MB.', assignee: 'Priya Sharma' },
    { subject: 'SSL certificate renewal reminder', status: 'resolved', priority: 'low', description: 'Quarterly reminder to verify SSL cert status for api.correctora.ai.', assignee: 'Tom Fischer' },
    { subject: 'New onboarding flow for team accounts', status: 'open', priority: 'low', description: 'Design and implement a guided setup wizard for new team administrators.', assignee: 'Alex Kim' },
    { subject: 'Autocomplete suggestions lag in long documents', status: 'open', priority: 'high', description: 'Documents over 10K words cause 2-3 second delay between keystrokes and autocomplete popup.', assignee: 'Raj Patel' },
    { subject: 'Incorrect tone scoring for formal emails', status: 'in-progress', priority: 'medium', description: 'Formal business emails are being flagged as "too casual" by the tone analysis engine.', assignee: 'Fatima Al-Rashid' },
    { subject: 'Dark mode contrast issues on settings page', status: 'open', priority: 'low', description: 'Several labels and input borders are barely visible in dark mode on the account settings page.', assignee: 'Sophie Brennan' },
    { subject: 'Kubernetes pod OOM kills during peak traffic', status: 'in-progress', priority: 'critical', description: 'Grammar engine pods hitting memory limits and getting killed during 9-11 AM peak window.', assignee: 'Daniel Kwon' },
    { subject: 'Export to DOCX loses custom formatting', status: 'open', priority: 'medium', description: 'Custom highlighting and comment annotations are stripped when exporting corrected documents to DOCX.', assignee: 'Mia Torres' },
    { subject: 'Database replication lag causing stale reads', status: 'resolved', priority: 'high', description: 'Read replicas lagging 5-8 seconds behind primary during write-heavy operations.', assignee: 'Leo Andersen' }
];

export const RELEASES = [
    { version: 'v3.4.2', date: 'Feb 28, 2026', description: 'Improved passive voice detection accuracy by 12%.' },
    { version: 'v3.4.1', date: 'Feb 15, 2026', description: 'Fixed memory leak in real-time grammar checking engine.' },
    { version: 'v3.4.0', date: 'Jan 30, 2026', description: 'Added support for 8 new languages including Arabic and Hindi.' },
    { version: 'v3.3.5', date: 'Jan 10, 2026', description: 'Security patch for API authentication module.' },
    { version: 'v3.3.4', date: 'Dec 18, 2025', description: 'Performance boost for real-time suggestions — 35% faster inference.' },
    { version: 'v3.3.3', date: 'Dec 02, 2025', description: 'Added team collaboration features for enterprise accounts.' },
    { version: 'v3.3.2', date: 'Nov 15, 2025', description: 'Fixed false positives in academic citation detection.' }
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
    { timestamp: 'Mar 04, 09:45 AM', level: 'warning', service: 'api-gateway', message: 'SSL handshake latency spike detected (avg 340ms)', count: 3 },
    { timestamp: 'Mar 04, 03:22 AM', level: 'error', service: 'grammar-engine', message: 'CUDA out of memory — GPU inference batch rejected', count: 8 },
    { timestamp: 'Mar 03, 07:10 PM', level: 'warning', service: 'auth-service', message: 'Unusual login pattern detected — 47 attempts from single IP in 2 min', count: 1 },
    { timestamp: 'Mar 03, 11:30 AM', level: 'error', service: 'notification-service', message: 'Email delivery failed — SMTP relay timeout (smtp.correctora.ai)', count: 15 },
    { timestamp: 'Mar 02, 04:55 PM', level: 'warning', service: 'document-parser', message: 'Unsupported font fallback triggered — Noto Sans CJK substituted', count: 6 }
];
