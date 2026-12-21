# Blogo

Blogo is a blogging app where people can write full articles, share short "pulses" (up to 60 characters), like and save posts, and join the conversation in the comments. It has a separate admin panel for looking after the community.

The frontend is built with React and Vite, and the backend is a REST API built with Node.js, Express and MongoDB.

## What you can do

**As a visitor**
- Read articles and pulses, explore categories and read comments.

**As a signed-in user**
- Sign up with email and password, or use **Sign in with Google**.
- Publish articles (with an optional cover image) and pulses.
- Edit or delete your own posts.
- Like, save and comment.
- Change your username or password, and reset a forgotten password with a code sent by email.

**As the admin**
- See an overview and analytics.
- Block or delete users, and remove posts or comments.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, React Router, Vite, plain CSS, Lucide icons |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Login | JSON Web Tokens (JWT), bcrypt, Google Identity Services |
| Images | Multer and Cloudinary |
| Email | Brevo |
| Hosting | Render |

## How the pieces fit together

```
Browser (React app)
      |  HTTP requests with JSON (or form data for images)
      v
Express API  ---->  MongoDB      (users, posts, comments, saved posts)
      |------------> Cloudinary  (post images)
      |------------> Brevo       (password reset emails)
      '------------> Google      (public keys used to verify Google sign-in)
```

Every request follows the same path through the backend:

**route → middleware → controller → model → response**

1. A **route** matches the URL.
2. **Middleware** runs checks first, such as "is this person signed in?".
3. The **controller** does the actual work.
4. The **model** reads or writes the database.
5. The controller sends back JSON. Errors passed to `next(error)` end up in one shared error handler.

For example, when you publish an article with a picture:

`POST /api/posts` → `checkAuth` → `upload` → `createPost` → Cloudinary → `Post` model → the new post is returned.

## Project structure

### Backend

```
Backend/
├── server.js                 Starts the app and connects the routes
├── config/
│   ├── db.js                 MongoDB connection
│   ├── cloudinary.js         Image hosting setup
│   ├── mailer.js             Sends email through Brevo
│   └── postRules.js          Categories and the pulse length limit
├── models/                   What we store in the database
│   ├── User.js
│   ├── Post.js               Articles and pulses
│   ├── Comment.js
│   ├── SavedPost.js          One row per bookmark
│   └── PasswordReset.js      Temporary reset codes (stored hashed)
├── routes/                   URL to controller mapping, one file per feature
├── controller/               The logic behind each URL
│   ├── authController.js     Register, login, Google login, password reset
│   ├── userController.js     Profile and change password
│   ├── postController.js     Posts, likes, views, image upload
│   ├── commentController.js
│   ├── savedPostController.js
│   └── adminController.js    Dashboard and moderation
├── middleware/
│   ├── checkAuth.js          Verifies the login token
│   ├── requireAdmin.js       Allows only the admin
│   ├── loginLimiter.js       Slows down repeated password guesses
│   ├── upload.js             Receives image files
│   ├── logger.js             Simple request logging
│   └── errorHandler.js       Turns errors into JSON replies
├── utils/
│   ├── ensureAdmin.js        Creates or repairs the admin account at startup
│   └── cascade.js            Deletes a post with its comments and bookmarks
└── scripts/
    └── seedDemo.js           Optional demo data
```

### Frontend

```
Frontend/src/
├── main.jsx          Starting point; loads the app and styles
├── App.jsx           All page routes
├── pages/            One file per screen (Home, Login, Settings and so on)
├── components/       Reusable pieces (post cards, modals, Google button)
├── context/          Shared state: signed-in user, feed, saved posts, pop-up messages
├── hooks/            Small reusable logic
├── lib/
│   ├── api.js        Every call to the backend lives here
│   └── posts.js      Helpers for formatting posts and dates
├── config/api.js     Builds the backend address
├── admin/            Admin panel screens and charts
├── landing/          The public landing page
└── styles/           CSS, split by area
```

## Where to look in the code

New to the project? Start with the thing you want to understand and open the files in this order.

| To understand | Frontend | Backend |
|---|---|---|
| Signing in | `pages/Login.jsx` → `lib/api.js` | `routes/authRoutes.js` → `controller/authController.js` |
| Google sign-in | `components/GoogleSignInButton.jsx` | `googleLogin` in `controller/authController.js` |
| Writing a post | `pages/NewStory.jsx` → `lib/api.js` | `routes/postRoutes.js` → `controller/postController.js` |
| Comments | `components/CommentsModal.jsx` | `controller/commentController.js` |
| Saved posts | `context/SavedContext.jsx` | `controller/savedPostController.js` |
| Admin panel | `admin/` | `controller/adminController.js` |

## How sign-in works

**Email and password.** We never store the password itself, only a bcrypt hash of it. When the password is correct, the server creates a token (JWT). The frontend keeps it in `sessionStorage` and sends it with later requests:

```
Authorization: Bearer <token>
```

A token lasts 7 days (12 hours for the admin), although closing the browser tab also signs you out.

**Google.**
1. Google's button gives the frontend a signed ID token.
2. The frontend sends it to `POST /api/auth/google`.
3. The backend checks that the token is genuine and was made for our app.
4. It finds or creates the user, then returns the same kind of token as a normal login.

Two rules are worth knowing:
- If you already have a password account with the same Gmail or Google Workspace email, the two are linked and the old password is removed. We don't verify emails at sign-up, so this stops someone who registered with your email from keeping access. You can set a new password with "Forgot password".
- The admin can only sign in with a password.

**Forgot password.** A 6-digit code is emailed (valid for 5 minutes, 5 attempts). A correct code gives a reset token valid for 10 minutes, and resetting the password signs out older sessions.

## API reference

🔒 needs a signed-in user. 👑 needs the admin.

| Method | URL | What it does |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in with email or username |
| POST | `/api/auth/google` | Sign in with Google |
| POST | `/api/auth/forgot-password` | Email a reset code |
| POST | `/api/auth/verify-otp` | Check the code |
| POST | `/api/auth/reset-password` | Set a new password |
| GET, PUT | `/api/users/profile` 🔒 | View or update your profile |
| PUT | `/api/users/change-password` 🔒 | Change your password |
| GET | `/api/posts` | List posts (`?type=` and `?category=` are optional) |
| POST | `/api/posts` 🔒 | Create a post |
| GET | `/api/posts/my-posts` 🔒 | Your own posts |
| GET | `/api/posts/:id` | One post |
| PUT, DELETE | `/api/posts/:id` 🔒 | Edit or delete your post |
| PUT, DELETE | `/api/posts/:id/like` 🔒 | Like or unlike |
| POST | `/api/posts/:id/view` | Count a read |
| GET | `/api/comments/:postId` | Comments on a post |
| POST | `/api/comments/:postId` 🔒 | Add a comment |
| DELETE | `/api/comments/:commentId` 🔒 | Delete your comment |
| GET | `/api/saved-posts` 🔒 | Your saved posts |
| POST, DELETE | `/api/saved-posts/:postId` 🔒 | Save or unsave |
| GET | `/api/admin/overview`, `/analytics` 👑 | Dashboard numbers |
| GET | `/api/admin/users`, `/posts`, `/comments` 👑 | Lists for moderation |
| PATCH | `/api/admin/users/:id/status` 👑 | Block or unblock |
| DELETE | `/api/admin/users/:id`, `/posts/:id`, `/comments/:id` 👑 | Remove content or accounts |
| GET | `/api/health` | Check the server and which settings are present |

## Run it on your computer

You need Node.js (20.19+ or 22.12+), MongoDB (local or Atlas), and accounts for Cloudinary, Brevo and Google Cloud.

```bash
git clone https://github.com/Ganesh23-jsp/Blog_Application.git
cd Blog_Application
```

**1. Add your settings.** The backend and frontend each need their own private `.env` file. Ask a project maintainer for the setup values. These files are never uploaded to GitHub.

**2. Start the backend.**

```bash
cd Backend
npm install
npm run dev
```

**3. Start the frontend** in a second terminal, from the project's main folder.

```bash
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

**Google setup.** In Google Cloud Console, create an OAuth client of type *Web application*. Add `http://localhost`, `http://localhost:5173` and your live frontend address under *Authorized JavaScript origins*.

## Deploying on Render

| Service | Type | Settings |
|---|---|---|
| Backend | Web Service | Root `Backend`, build `npm install`, start `npm start` |
| Frontend | Static Site | Root `Frontend`, build `npm install && npm run build`, publish `dist` |

Add each service's private settings in the Render dashboard. For the frontend, add a rewrite rule from `/*` to `/index.html` so page refreshes work. Redeploy the frontend whenever its settings change.

## Common problems

| Problem | What to check |
|---|---|
| Google button is missing | The frontend has its Google settings, and was restarted or redeployed |
| Google says the origin is not allowed | The exact frontend address is in Authorized JavaScript origins |
| "Google sign-in is not set up" | The backend has its Google settings, and was restarted |
| "Can't reach the server" | The backend is running and the frontend points to the right address |
| Reset email doesn't arrive | The email service is set up and the sender address is verified |

## A note on secrets

Never commit `.env` files, passwords or API keys.