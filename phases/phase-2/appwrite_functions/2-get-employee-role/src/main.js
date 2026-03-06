// returns employee role for the correctora ai portal
export default async ({ req, res, log, error }) => {
    try {
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) {
            return res.json({ ok: false, message: 'Unauthorized.' }, 401);
        }

        return res.json({ ok: true, role: 'employee', name: 'Guest Employee' });

    } catch (err) {
        error(`2-get-employee-role error: ${err.message}`);
        return res.json({ ok: false, message: 'Server error.' }, 500);
    }
};
