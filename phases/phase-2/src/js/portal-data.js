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
    { subject: 'Document editor toolbar wraps on smaller laptops', status: 'open', priority: 'medium', description: 'The secondary action row drops below the primary row at 1366px wide screens.', assignee: 'Mia Torres' },
    { subject: 'Onboarding checklist misses final confirmation step', status: 'in-progress', priority: 'high', description: 'New team workspaces sometimes skip the confirmation card after setup.', assignee: 'Emily Larson' },
    { subject: 'Spellcheck history panel scroll position resets', status: 'open', priority: 'medium', description: 'Returning to the history panel always jumps back to the top item.', assignee: 'James Park' },
    { subject: 'Arabic copy needs updated empty-state wording', status: 'resolved', priority: 'low', description: 'Localized empty states were refreshed to match the latest content guide.', assignee: 'Omar Hassan' },
    { subject: 'QA preview build needs clearer release badge spacing', status: 'in-progress', priority: 'low', description: 'Release chips feel cramped on the overview page after the last layout pass.', assignee: 'Priya Sharma' },
    { subject: 'Long document titles overlap the export button', status: 'open', priority: 'high', description: 'Titles above 80 characters collide with the export controls in the editor shell.', assignee: 'Sophie Brennan' },
    { subject: 'Recent drafts list should support keyboard focus ring', status: 'open', priority: 'medium', description: 'Keyboard users need a clearer focus state while moving across the drafts rail.', assignee: 'Alex Kim' },
    { subject: 'Analytics dashboard totals lag by one refresh cycle', status: 'resolved', priority: 'medium', description: 'The cache invalidation fix has been rolled out and is awaiting QA confirmation.', assignee: 'Yuki Tanaka' },
    { subject: 'Bulk invite modal closes after successful import', status: 'open', priority: 'medium', description: 'The modal should stay open long enough to show the import summary message.', assignee: 'Sarah Okonkwo' },
    { subject: 'Mobile header needs tighter spacing on narrow widths', status: 'in-progress', priority: 'low', description: 'The stacked logo and badge spacing should be reduced below 380px screens.', assignee: 'Lena Volkov' }
];

export const RELEASES = [
    { version: 'v3.4.2', date: 'Feb 28, 2026', description: 'Refined document history loading to reduce flicker during page transitions.' },
    { version: 'v3.4.1', date: 'Feb 15, 2026', description: 'Improved dashboard spacing and responsive behavior across tablet breakpoints.' },
    { version: 'v3.4.0', date: 'Jan 30, 2026', description: 'Added collaborative review notes for internal team workspaces.' },
    { version: 'v3.3.5', date: 'Jan 10, 2026', description: 'Refreshed release center cards and standardized overview widgets.' },
    { version: 'v3.3.4', date: 'Dec 18, 2025', description: 'Updated document import states and clearer retry messaging.' },
    { version: 'v3.3.3', date: 'Dec 02, 2025', description: 'Expanded team dashboard filters for larger enterprise workspaces.' },
    { version: 'v3.3.2', date: 'Nov 15, 2025', description: 'Resolved several UI polish issues across editor onboarding screens.' }
];

export const STATUS = {
    uptime: '99.97%',
    responseTime: '42ms',
    activeUsers: '28,451',
    lastCheck: '2 minutes ago'
};

export const ERRORS = [
    { timestamp: 'Mar 06, 10:42 AM', level: 'error', service: 'editor-shell', message: 'Document preview pane failed to restore the last scroll position', count: 6 },
    { timestamp: 'Mar 06, 09:15 AM', level: 'warning', service: 'release-center', message: 'Release badge contrast dropped below design threshold on one widget', count: 3 },
    { timestamp: 'Mar 05, 11:58 PM', level: 'error', service: 'notification-center', message: 'Digest summary email queued twice for the same workspace', count: 2 },
    { timestamp: 'Mar 05, 06:30 PM', level: 'warning', service: 'editor-shell', message: 'Autosave fallback activated after delayed draft sync response', count: 9 },
    { timestamp: 'Mar 05, 02:12 PM', level: 'error', service: 'document-parser', message: 'PDF import skipped one embedded image during preview generation', count: 1 },
    { timestamp: 'Mar 04, 09:45 AM', level: 'warning', service: 'workspace-nav', message: 'Sidebar animation exceeded its target timing on low-power devices', count: 4 },
    { timestamp: 'Mar 04, 03:22 AM', level: 'error', service: 'comments-panel', message: 'Resolved comments briefly reappeared after tab restore', count: 5 },
    { timestamp: 'Mar 03, 07:10 PM', level: 'warning', service: 'team-directory', message: 'Avatar placeholder style mismatch detected in one department group', count: 2 },
    { timestamp: 'Mar 03, 11:30 AM', level: 'error', service: 'export-center', message: 'DOCX export summary card rendered an empty badge label', count: 3 },
    { timestamp: 'Mar 02, 04:55 PM', level: 'warning', service: 'document-parser', message: 'Fallback font used for one unsupported heading style', count: 6 }
];
