# Blogo — Frontend (React + Vite)

A quiet reading room: a glass-style blog client for your Express/MongoDB backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Start the backend too (`cd Backend && npm run dev`, port 5001).
In development Vite forwards every `/api/...` request to `http://localhost:5001`
(see `vite.config.js`), so you don't need CORS settings or a `.env` file.

## Deploy (Render static site)

1. Build command: `npm install && npm run build`, publish directory: `dist`
2. Environment variable: `VITE_API_URL=https://<your-backend>.onrender.com` (no trailing slash)
3. Add a rewrite rule `/*  ->  /index.html` (Redirects/Rewrites tab) so refreshing `/article/123` works.

## Screens (from the design PDF)

| Route | Screen |
|---|---|
| `/login` | Welcome back (sign in with email **or** username) |
| `/register` | Join Blogo — iPhone-Settings glass style |
| `/forgot-password` | Email → 6-digit code → new password |
| `/` | Home — "A good day to read." |
| `/explore` | Find your next read (live search) |
| `/saved` | Worth keeping (bookmarks) |
| `/myblogs` | Your words, gathered (edit / delete) |
| `/newstory` | Write something (title, story, picture) |
| `/settings` | Make it yours (change password, sign out) |
| `/article/:id` | The full story — opened with a **double-click** |

Comments open as a glass popover from the speech-bubble icon on any story.

## How stories behave

* Single click on a card selects it (glass highlight). **Double-click** (or Enter, or a tap on touch screens) opens the article.
* On cards the picture takes **30%** of the width. In the article the **text is read first and the picture sits below it** (click it to enlarge).

## Backend mapping

| Feature | Endpoint |
|---|---|
| Sign in / register | `POST /api/auth/login`, `/register` |
| Forgot password | `POST /api/auth/forgot-password`, `/verify-otp`, `/reset-password` |
| Profile (`@username`) | `GET /api/users/profile` |
| Change password | `PUT /api/users/change-password` |
| Feed / my stories | `GET /api/posts`, `GET /api/posts/my-posts` |
| Publish / edit / delete | `POST /api/posts`, `PUT /api/posts/:id`, `DELETE /api/posts/:id` (multipart, field `image`) |
| Like | `PUT /api/posts/:id/like` |
| Comments | `GET/POST /api/comments/:postId`, `DELETE /api/comments/:commentId` |
| Saved | `GET /api/saved-posts`, `POST/DELETE /api/saved-posts/:postId` |

**Titles:** the backend Post has no `title` field, so Blogo saves the title as the first
line of `content` (title, blank line, story). `src/lib/posts.js` builds and reads that format,
so no backend change is needed. Older posts without a title get one from their first words.

## Folder map

```
src/
  main.jsx, App.jsx        entry + routes
  config/api.js            VITE_API_URL helper
  lib/api.js               every API call, token handling
  lib/posts.js             title/paragraph/read-time helpers
  context/                 Auth, Feed (all posts), Saved, Toast
  hooks/                   like/save/copy logic, auth guard, image preview
  components/              Sidebar, RightRail, PostCard, CommentsModal, ...
  pages/                   one file per screen
  styles/                  base, shell, cards, article, forms, auth, overlays
```
