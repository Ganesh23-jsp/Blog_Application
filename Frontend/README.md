# Blogo — Frontend (React + Vite)

```bash
npm install
npm run dev        # http://localhost:5173  (API calls to /api go to http://localhost:5001)
npm run build      # production build in dist/
```

Production (Render static site): build command `npm install && npm run build`, publish directory `dist`,
environment variable `VITE_API_URL=https://<your-backend>.onrender.com` (no trailing slash),
and a rewrite rule `/*  ->  /index.html`.

## Pages

| Route | What |
|---|---|
| `/` | Landing page (signed-in people are sent to `/home`) |
| `/home` | Article feed (long posts) |
| `/pulse` | Pulses: quick memories, up to 60 characters |
| `/explore` | Search + filters (type, category) |
| `/saved`, `/myblogs` | Bookmarks; your own articles and pulses (edit/delete) |
| `/newstory` | Compose. The **Pulse** switch turns it into a 60-character memory |
| `/article/:id` | Reading card (opens on double-click or "Read More") |
| `/settings`, `/settings/profile`, `/settings/password` | Account center |
| `/login`, `/register`, `/forgot-password` | Auth |
| `/admin/login`, `/admin`, `/admin/posts`, `/admin/users`, `/admin/comments` | Admin (admin account only) |
| `/privacy`, `/terms` | Template legal pages — review before publishing |

## Where to edit things

* Landing page text and sample stories: `src/landing/content.js`
* Landing illustrations: `src/components/Scene.jsx` (swap for real photos by using `<img src="/landing/photo.jpg">`)
* Pulse length and categories: `src/lib/posts.js` (and `Backend/config/postRules.js`, keep both the same)
* Image above/below the text in the reading card: `src/styles/reader.css` (`.reader__figure { order }`)
* Colours and fonts: `src/styles/base.css` (`:root`)
