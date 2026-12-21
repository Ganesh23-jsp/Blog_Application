
/*
 * Optional demo data so the admin dashboard has something to show.
 *
 *   npm run seed:demo           add demo users, articles, pulses, comments, likes
 *   npm run seed:demo:remove    remove ONLY the demo data again
 *
 * Demo users are named demo_* with @demo.blogo.invalid emails and have
 * unusable random passwords, so nobody can sign in as them.
 * Refuses to run when NODE_ENV=production unless you add --force.
 */
import "dotenv/config";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import SavedPost from "../models/SavedPost.js";

const DAY = 86400000;
const args = process.argv.slice(2);
const remove = args.includes("--remove");
const force = args.includes("--force");

if (process.env.NODE_ENV === "production" && !force) {
    console.error("Refusing to run in production. Add --force if you really want demo data there.");
    process.exit(1);
}
// Helper functions for random selection and date calculations
const pick = (list, n) => list[n % list.length];
const rand = (max) => Math.floor(Math.random() * max);
const daysAgo = (d, extraHours = 0) => new Date(Date.now() - d * DAY - extraHours * 3600000);
// Demo data arrays for users, articles, pulses, and comments
const PEOPLE = ["maya", "theo", "nadia", "arjun", "lena", "kofi"];
// Demo articles with title, category, and content
const ARTICLES = [
    ["The quiet art of noticing", "Life & culture", "The first time I walked around the lake without my phone, I spent most of the morning reaching for it.\n\nThen a flock of birds lifted from the reeds, and I forgot what I had been looking for."],
    ["Make room for small rituals", "Creativity", "Most of my best ideas arrive while the kettle is heating.\n\nA ritual does not need to be impressive. It only needs to be repeated until it feels like home."],
    ["Notes from a slower city", "Travel", "I spent an afternoon getting lost, and a little wandering taught me more than the map did.\n\nThe bakery on the corner opened at six, and everyone seemed to know each other."],
    ["Why I write by hand again", "Creativity", "A pen slows me down in a way a keyboard never could.\n\nThe pauses between words turned out to be where the thinking lives."],
    ["A beginner's guide to quiet mornings", "Wellness", "Wake ten minutes earlier than you need to. Do nothing useful.\n\nIt feels strange for about a week, and then it becomes the best part of the day."],
    ["What a small database taught me", "Technology", "My first project had three tables and one very honest bug.\n\nFixing it taught me more about trust in data than any course."],
    ["Soup for the second week of rain", "Food", "Onions, patience, and whatever is left in the fridge.\n\nGood soup is mostly a matter of staying near the stove."],
    ["Ten minutes on the train", "Life & culture", "I started reading on my commute instead of scrolling.\n\nBy the end of the month I had finished two books and one long-overdue thought."]
];
// Demo pulses with content and category
const PULSES = [
    ["Tea tastes better in the rain", "Life & culture"],
    ["Found my old notebook today", "Creativity"],
    ["Sunrise from the train window", "Travel"],
    ["Debugged it by explaining it aloud", "Technology"],
    ["Ten quiet minutes before work", "Wellness"],
    ["Grandma's recipe finally worked", "Food"],
    ["First chapter done, finally", "Creativity"],
    ["Walked home the long way", "Life & culture"],
    ["A stranger smiled at the station", "Travel"],
    ["Cold water, warm sun, good day", "Wellness"]
];
// Demo comments for posts
const COMMENTS = [
    "This made me slow down. Thank you.",
    "I read this twice. Beautiful.",
    "Needed this today.",
    "Saved this for later.",
    "Love the way you describe it.",
    "More of this, please!",
    "That last line stayed with me."
];
// Connect to the MongoDB database using the connection string from environment variables
await mongoose.connect(process.env.MONGO_URI);
// Find all demo users by their email pattern and collect their IDs
const demoUsers = await User.find({ email: /@demo\.blogo\.invalid$/ }).select("_id");
const demoIds = demoUsers.map((u) => u._id);

// Always clear previous demo data first, so running twice never duplicates it.
if (demoIds.length) {
    const posts = await Post.find({ author: { $in: demoIds } }).select("_id");
    const postIds = posts.map((p) => p._id);
    await Comment.deleteMany({ $or: [{ author: { $in: demoIds } }, { post: { $in: postIds } }] });
    await SavedPost.deleteMany({ $or: [{ user: { $in: demoIds } }, { post: { $in: postIds } }] });
    await Post.deleteMany({ _id: { $in: postIds } });
    await User.deleteMany({ _id: { $in: demoIds } });
    console.log(`Removed ${demoIds.length} demo users and their content.`);
}
// If the --remove flag was passed, exit now after clearing demo data.
if (remove) {
    await mongoose.disconnect();
    process.exit(0);
}
// Create a locked password for demo users and insert them into the database
const lockedPassword = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
const users = PEOPLE.map((name, i) => ({
    _id: new mongoose.Types.ObjectId(),
    username: `demo_${name}`,
    email: `${name}@demo.blogo.invalid`,
    password: lockedPassword,
    profileImage: "",
    bio: "",
    role: "user",
    isBlocked: false,
    tokenVersion: 0,
    createdAt: daysAgo(40 - i * 6),
    updatedAt: daysAgo(40 - i * 6)
}));
await User.collection.insertMany(users);
// Create demo posts (articles and pulses) with random authors, content, and timestamps
const posts = [];
ARTICLES.forEach(([title, category, content], i) => {
    const created = daysAgo(2 + i * 4, rand(20));
    posts.push({
        _id: new mongoose.Types.ObjectId(), author: pick(users, i)._id, type: "article",
        title, content, category, imageUrl: "", views: 40 + rand(400), likesCount: 0, likedBy: [],
        createdAt: created, updatedAt: created, __v: 0
    });
});
PULSES.forEach(([content, category], i) => {
    const created = daysAgo(1 + i * 3, rand(20));
    posts.push({
        _id: new mongoose.Types.ObjectId(), author: pick(users, i + 2)._id, type: "pulse",
        title: "", content, category, imageUrl: "", views: 10 + rand(120), likesCount: 0, likedBy: [],
        createdAt: created, updatedAt: created, __v: 0
    });
});

// likes: each post gets likes from a few different demo users
for (const post of posts) {
    const likers = users.filter(() => Math.random() < 0.55).map((u) => u._id);
    post.likedBy = likers;
    post.likesCount = likers.length;
}
await Post.collection.insertMany(posts);
// Create demo comments and saved posts for the created posts, with random authors and timestamps
const comments = [];
const saves = [];
posts.forEach((post, i) => {
    const howMany = rand(4);
    for (let c = 0; c < howMany; c++) {
        const when = new Date(post.createdAt.getTime() + (c + 1) * 3 * 3600000);
        comments.push({
            _id: new mongoose.Types.ObjectId(), post: post._id, author: pick(users, i + c + 1)._id,
            text: pick(COMMENTS, i + c), createdAt: when, updatedAt: when, __v: 0
        });
    }
    users.forEach((u, k) => {
        if (String(u._id) !== String(post.author) && Math.random() < 0.25) {
            const when = new Date(post.createdAt.getTime() + (k + 1) * 5 * 3600000);
            saves.push({ _id: new mongoose.Types.ObjectId(), user: u._id, post: post._id, createdAt: when, updatedAt: when, __v: 0 });
        }
    });
});
if (comments.length) await Comment.collection.insertMany(comments);
if (saves.length) await SavedPost.collection.insertMany(saves);
// Log the counts of demo data added and disconnect from the database
console.log(`Demo data added: ${users.length} users, ${ARTICLES.length} articles, ${PULSES.length} pulses, ${comments.length} comments, ${saves.length} saves.`);
await mongoose.disconnect();
