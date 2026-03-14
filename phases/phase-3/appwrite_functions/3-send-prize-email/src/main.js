// sends prize claim emails with unique tokens after phase 3 completion
import { Client, Databases, Users, Teams, ID, Query, Permission, Role } from 'node-appwrite';
import { Resend } from 'resend';

const FORMS_DB = 'forms';
const PRIZE_COLLECTION = 'phase_three_prize';

// generates a cryptographic token for prize claim urls
function generateToken() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const bytes = new Uint8Array(64);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, b => chars[b % chars.length]).join('');
}

// escapes html entities for safe insertion
function esc(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// builds the prize claim email html matching project brand
function buildPrizeEmail(name, claimUrl) {
    const greeting = name ? `Hey <strong>${esc(name)}</strong>,` : 'Hey there,';

    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f8f8f8;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:520px;margin:40px auto;background:white;border:3px solid #4c0900;border-radius:16px;overflow:hidden;">
        <div style="padding:28px 30px;border-bottom:2px solid #f0ebe6;text-align:center;">
            <h1 style="margin:0;color:#4c0900;font-size:24px;font-weight:900;letter-spacing:-1px;">Access Denied?</h1>
            <p style="margin:6px 0 0;font-size:13px;color:#8e8781;font-weight:500;">CTF Competition Platform</p>
        </div>
        <div style="padding:32px 30px;">
            <p style="font-size:15px;color:#333;margin:0 0 6px;">${greeting}</p>
            <p style="font-size:15px;color:#666;margin:0 0 20px;line-height:1.5;">You successfully exploited the race condition in <strong style="color:#4c0900;">Phantom Reef</strong>'s checkout system and purchased 8 different species with limited balance. Phase 3 is complete!</p>

            <div style="background:#f8f8f8;border:2px solid #4c0900;border-radius:12px;padding:16px 18px;margin:0 0 24px;">
                <p style="font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:2px;color:#da3533;margin:0 0 8px;">YOUR PRIZE</p>
                <p style="font-size:15px;line-height:1.65;color:#4c0900;margin:0;font-weight:700;">50 EGP + Domain Name (.tech or .online) for 1 Year</p>
            </div>

            <p style="font-size:15px;color:#666;margin:0 0 24px;line-height:1.5;">Click below to choose your domain name and submit your contact details so we can deliver your rewards.</p>

            <div style="text-align:center;margin:0 0 24px;">
                <a href="${claimUrl}" style="display:inline-block;background:#da3533;color:white;padding:14px 36px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:900;border:2px solid #4c0900;letter-spacing:0.5px;">
                    CLAIM YOUR PRIZE
                </a>
            </div>

            <p style="font-size:13px;color:#8e8781;text-align:center;margin:0 0 16px;line-height:1.5;">This link is unique to you. Do not share it with anyone.<br>If you have questions, email <a href="mailto:support@access.denied.online" style="color:#da3533;font-weight:700;">support@access.denied.online</a></p>
            <p style="font-size:11px;color:#bbb;text-align:center;margin:0;word-break:break-all;">Or copy this link: ${claimUrl}</p>
        </div>
        <div style="background:#f8f8f8;padding:18px 30px;text-align:center;border-top:1px solid #e8e3de;">
            <p style="margin:0;font-size:12px;color:#8e8781;">Access Denied CTF &copy; 2026</p>
        </div>
    </div>
</body>
</html>`;
}

// main handler - resolves members, creates tokens with row permissions, sends emails
export default async ({ req, res, log, error }) => {
    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const { entity_id, entity_type } = body;

        if (!entity_id || !entity_type) {
            return res.json({ ok: false, message: 'Missing entity info.' }, 400);
        }

        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);
        const users = new Users(client);
        const teams = new Teams(client);
        const resend = new Resend(process.env.RESEND_API_KEY);
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
        const siteUrl = (process.env.SITE_URL || 'https://access.denied.online').replace(/\/$/, '');

        // check if tokens already exist for this entity
        const existing = await databases.listDocuments(FORMS_DB, PRIZE_COLLECTION, [
            Query.equal('entity_id', [entity_id]),
            Query.limit(1)
        ]);

        if (existing.total > 0) {
            log(`tokens already exist for ${entity_id}, skipping email`);
            return res.json({ ok: true, message: 'Emails already sent.' });
        }

        // resolve members to email
        const members = [];

        if (entity_type === 'team') {
            try {
                const memberships = await teams.listMemberships(entity_id);
                for (const m of memberships.memberships) {
                    try {
                        const user = await users.get(m.userId);
                        members.push({
                            user_id: user.$id,
                            email: user.email,
                            name: user.name || ''
                        });
                    } catch (e) {
                        log(`could not get user ${m.userId}: ${e.message}`);
                    }
                }
            } catch (e) {
                log(`could not list team members: ${e.message}`);
            }
        } else {
            try {
                const user = await users.get(entity_id);
                members.push({
                    user_id: user.$id,
                    email: user.email,
                    name: user.name || ''
                });
            } catch (e) {
                log(`could not get user ${entity_id}: ${e.message}`);
            }
        }

        if (members.length === 0) {
            return res.json({ ok: false, message: 'No members found.' }, 404);
        }

        // create a token and send email for each member
        let sent = 0;
        for (const member of members) {
            const token = generateToken();
            const claimUrl = `${siteUrl}/phases/prize-claim.html?token=${token}`;

            // row-level security: only this specific user can read their own document
            await databases.createDocument(FORMS_DB, PRIZE_COLLECTION, ID.unique(), {
                entity_id,
                entity_type,
                user_id: member.user_id,
                email: member.email,
                token,
                submitted: false,
                created_at: Date.now()
            }, [
                Permission.read(Role.user(member.user_id))
            ]);

            try {
                await resend.emails.send({
                    from: `Access Denied CTF <${fromEmail}>`,
                    to: [member.email],
                    subject: 'Phase 3 Prize — Claim Your Domain & Reward',
                    html: buildPrizeEmail(member.name, claimUrl)
                });
                sent++;
                log(`prize email sent to ${member.email}`);
            } catch (e) {
                log(`failed to send email to ${member.email}: ${e.message}`);
            }
        }

        return res.json({ ok: true, message: `Sent ${sent} prize email(s).` });

    } catch (err) {
        error(`3-send-prize-email error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
