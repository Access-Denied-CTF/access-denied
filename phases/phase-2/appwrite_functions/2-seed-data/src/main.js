// one-time seeder for phase 2 employees and support tickets
import { Client, Databases, ID } from 'node-appwrite';

const PHASE_TWO_DB = 'PhaseTwo';
const EMPLOYEES_COLLECTION = 'employees';
const TICKETS_COLLECTION = 'support-tickets';

const EMPLOYEES = [
    { name: 'Diana Reeves', role: 'Supervisor', department: 'Executive', avatar_seed: 'diana-reeves' },
    { name: 'Marcus Chen', role: 'Admin', department: 'Engineering', avatar_seed: 'marcus-chen' },
    { name: 'Sarah Okonkwo', role: 'Lead Developer', department: 'Engineering', avatar_seed: 'sarah-okonkwo' },
    { name: 'James Park', role: 'Developer', department: 'Engineering', avatar_seed: 'james-park' },
    { name: 'Lena Volkov', role: 'Developer', department: 'Engineering', avatar_seed: 'lena-volkov' },
    { name: 'Tom Fischer', role: 'Support', department: 'Customer Success', avatar_seed: 'tom-fischer' },
    { name: 'Priya Sharma', role: 'QA Engineer', department: 'Quality', avatar_seed: 'priya-sharma' },
    { name: 'Alex Kim', role: 'Intern', department: 'Engineering', avatar_seed: 'alex-kim' },
    { name: 'Nadia Petrova', role: 'DevOps Engineer', department: 'Infrastructure', avatar_seed: 'nadia-petrova' },
    { name: 'Carlos Ramirez', role: 'Security Analyst', department: 'Security', avatar_seed: 'carlos-ramirez' },
    { name: 'Yuki Tanaka', role: 'Data Analyst', department: 'Analytics', avatar_seed: 'yuki-tanaka' },
    { name: 'Omar Hassan', role: 'Technical Writer', department: 'Documentation', avatar_seed: 'omar-hassan' },
    { name: 'Emily Larson', role: 'Product Manager', department: 'Product', avatar_seed: 'emily-larson' },
    { name: 'Raj Patel', role: 'Backend Developer', department: 'Engineering', avatar_seed: 'raj-patel' }
];

const TICKETS = [
    { subject: 'Grammar engine returns incorrect suggestions for passive voice', status: 'open', priority: 'high', description: 'Users report passive voice detection producing false positives in technical writing contexts.', assignee: 'Sarah Okonkwo' },
    { subject: 'API rate limiting not enforced for free-tier users', status: 'in-progress', priority: 'critical', description: 'Free tier users are exceeding rate limits without being throttled.', assignee: 'Marcus Chen' },
    { subject: 'Dashboard loading slowly for enterprise accounts', status: 'open', priority: 'medium', description: 'Enterprise customers with 50+ team members report 8-10 second load times.', assignee: 'James Park' },
    { subject: 'Spell check fails on multi-language documents', status: 'resolved', priority: 'medium', description: 'Documents mixing English and Spanish trigger incorrect corrections.', assignee: 'Lena Volkov' },
    { subject: 'Mobile app crashes on document upload', status: 'in-progress', priority: 'high', description: 'iOS 17 users experience crashes when uploading PDFs larger than 5MB.', assignee: 'Priya Sharma' },
    { subject: 'SSL certificate renewal reminder', status: 'resolved', priority: 'low', description: 'Quarterly reminder to verify SSL cert status for api.correctora.ai.', assignee: 'Tom Fischer' },
    { subject: 'New onboarding flow for team accounts', status: 'open', priority: 'low', description: 'Design and implement a guided setup wizard for new team administrators.', assignee: 'Alex Kim' }
];

// seeds employees and support tickets into the phase 2 database
export default async ({ req, res, log, error }) => {
    try {
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        let employeeCount = 0;
        for (const emp of EMPLOYEES) {
            await databases.createDocument(PHASE_TWO_DB, EMPLOYEES_COLLECTION, ID.unique(), emp);
            employeeCount++;
        }
        log(`Seeded ${employeeCount} employees`);

        let ticketCount = 0;
        for (const ticket of TICKETS) {
            await databases.createDocument(PHASE_TWO_DB, TICKETS_COLLECTION, ID.unique(), ticket);
            ticketCount++;
        }
        log(`Seeded ${ticketCount} support tickets`);

        return res.json({ ok: true, employees: employeeCount, tickets: ticketCount });

    } catch (err) {
        error(`2-seed-data error: ${err.message}`);
        return res.json({ ok: false, message: err.message }, 500);
    }
};
