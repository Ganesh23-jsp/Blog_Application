<<<<<<< HEAD
// Sample Posts data for Landing Page
=======
/* Everything written on the landing page lives here, so it is easy to edit. */

>>>>>>> origin/main
export const SAMPLE_POSTS = [
  {
    id: "sample-1",
    scene: "lake",
    category: "Life & culture",
    minutes: 5,
    date: "Nov 12",
    title: "The quiet art of noticing",
    excerpt: "On slowing down long enough to see what was there all along.",
    authorName: "Maya Chen",
    paragraphs: [
      "The first time I walked around the lake without my phone, I spent most of the morning reaching for it. Then a flock of birds lifted from the reeds, and I forgot what I'd been looking for.",
      "Noticing is less a talent than a habit. It starts with small stops: the light on the water, the sound of a bicycle bell, the way a stranger holds a door.",
      "I still carry my phone. I just let it stay quiet in my pocket a little longer each day.",
    ],
  },
  {
    id: "sample-2",
    scene: "coffee",
    category: "Creativity",
    minutes: 4,
    date: "Nov 9",
    title: "Make room for small rituals",
    excerpt: "Why the smallest things we do each day can make the biggest difference.",
    authorName: "Theo Park",
    paragraphs: [
      "Most of my best ideas arrive while the kettle is heating. For years I thought that was a coincidence.",
      "A ritual doesn't need to be impressive. It only needs to be repeated until it feels like home: the same cup, the same chair, the same ten quiet minutes.",
      "When the day gets loud, those small anchors are what I come back to.",
    ],
  },
  {
    id: "sample-3",
    scene: "street",
    category: "Travel",
    minutes: 7,
    date: "Nov 3",
    title: "Notes from a slower city",
    excerpt: "An afternoon spent getting lost, and what a little wandering can teach us.",
    authorName: "Nadia Ellis",
    paragraphs: [
      "I put the map away on purpose. The street curved, the ivy thickened, and a bakery on the corner was already open.",
      "Getting lost turned out to be the quickest way to meet a place. Everyone seemed to know everyone, and nobody was in a hurry to be anywhere else.",
      "I came home with no photographs of landmarks, and a clear memory of the smell of warm bread.",
    ],
  },
];

export const DEMO = {
  title: "The quiet art of noticing",
  likes: 24,
  comments: [
    { id: 1, name: "Nadia Ellis", text: "This made me notice how much I rush past on my morning walk. Thank you for that." },
    { id: 2, name: "Maya Chen", author: true, reply: true, text: "I'm glad it landed that way. Morning walks are where most of my ideas start." },
  ],
};

export const STEPS = [
  { icon: "UserPlus", title: "Create Your Account", text: "Register and create your personal account." },
  { icon: "BookOpen", title: "Explore Blogs", text: "Discover posts and read stories shared by other users." },
  { icon: "Pencil", title: "Publish Your Story", text: "Create a text-based or image-based blog post." },
  { icon: "MessageCircle", title: "Connect and Engage", text: "Like posts, participate in conversations and save interesting stories." },
  { icon: "User", title: "Manage Your Profile", text: "Update your personal information and manage your published content." },
];
