
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map();

const keyFor = (req) =>
    `${req.ip}|${String(req.body?.identifier || "").toLowerCase().trim()}`;

export const loginLimiter = (req, res, next) => {
    const key = keyFor(req);
    const now = Date.now();
    const entry = attempts.get(key);

    if (!entry || entry.resetAt < now) {
        attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
        return next();
    }

    entry.count += 1;
    if (entry.count > MAX_ATTEMPTS) {
        const minutes = Math.ceil((entry.resetAt - now) / 60000);
        return res.status(429).json({
            success: false,
            message: `Too many sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`
        });
    }
    next();
};

export const clearLoginAttempts = (req) => attempts.delete(keyFor(req));

setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of attempts) {
        if (entry.resetAt < now) attempts.delete(key);
    }
}, WINDOW_MS).unref();
