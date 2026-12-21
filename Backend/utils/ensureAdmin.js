import bcrypt from "bcryptjs";
import User from "../models/User.js";


// Runs at server start: makes sure exactly one admin exists, as set in .env.
const ensureAdmin = async () => {
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

    // Without proper admin settings, remove admin rights from everyone.
    if (!email || password.length < 12) {
        const demoted = await User.updateMany(
            { role: "admin" },
            { $set: { role: "user" }, $inc: { tokenVersion: 1 } }
        );
        console.warn(
            "[admin] ADMIN_EMAIL / ADMIN_PASSWORD (12+ characters) not set. " +
            `Admin access is disabled${demoted.modifiedCount ? " and existing admins were demoted" : ""}.`
        );
        return;
    }

    // Find the admin by email; create the account or repair it.
    let admin = await User.findOne({ email });

    if (!admin) {
        let username = (process.env.ADMIN_USERNAME || "blogo-admin").trim();
        if (await User.exists({ username })) {
            username = `${username}-${Math.random().toString(36).slice(2, 6)}`;
        }

        admin = await User.create({
            username,
            email,
            password: await bcrypt.hash(password, 12),
            role: "admin"
        });
        console.log(`[admin] Admin account created for ${email}`);
    } else {
        let changed = false;

        if (admin.role !== "admin") {
            admin.role = "admin";
            changed = true;
        }
        if (admin.isBlocked) {
            admin.isBlocked = false;
            changed = true;
        }
        if (!admin.password || !(await bcrypt.compare(password, admin.password))) {
            admin.password = await bcrypt.hash(password, 12);
            changed = true;
        }

        if (changed) {
            // Sign out every session that existed before this change.
            admin.tokenVersion = (admin.tokenVersion || 0) + 1;
            await admin.save();
            console.log(`[admin] Admin account updated for ${email}`);
        }
    }

    // Any other admin account becomes a normal user.
    await User.updateMany(
        { role: "admin", _id: { $ne: admin._id } },
        { $set: { role: "user" }, $inc: { tokenVersion: 1 } }
    );
};

export default ensureAdmin;
