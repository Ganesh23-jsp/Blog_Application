# Blog_Application
A Full stack blogging application


# Blog Application – Backend

A REST API backend for a blog application where users can create posts, share images, interact through comments, like posts, and save posts for later.

I built this project to get practical experience with Node.js, Express.js, MongoDB, authentication, file uploads, and API development. My main focus was understanding how a backend application works and how its different features connect with each other.

## Features

### Authentication

- User registration with username, email, and password.
- Login using either username or email.
- Password hashing using bcrypt.
- JWT-based authentication for protected routes.
- Forgot password functionality using email OTP verification.
- Change password after logging in.

### User Profile

- View logged-in user's profile.
- Update username and bio.
- Store profile image URL.

### Posts

- Create text-only posts.
- Create image-only posts.
- Create posts with both text and images.
- View all posts.
- View individual posts.
- View posts created by the logged-in user.
- Update and delete your own posts.

### Likes

- Increase the like count on posts.
- Like counts are maintained in MongoDB.

### Comments

- Add comments to posts.
- View comments with the author's username and profile image.
- Delete your own comments.

### Saved Posts

- Save posts for later.
- View saved posts.
- Remove posts from saved posts.
- Prevent duplicate saved-post entries for the same user.

### Image Uploads

- Upload post images using Multer.
- Store images in Cloudinary.
- Save the Cloudinary image URL in MongoDB.

## Tech Stack

| Technology     | Usage                   |
| -------------- | ----------------------- |
| Node.js        | JavaScript runtime      |
| Express.js     | Backend framework       |
| MongoDB        | Database                |
| Mongoose       | Database modeling       |
| JWT            | Authentication          |
| bcryptjs       | Password hashing        |
| Cloudinary     | Image storage           |
| Multer         | File uploads            |
| Nodemailer     | Email OTP functionality |
| Thunder Client | API testing             |

## Project Structure

```text
Backend/
│
├── config/
│   ├── db.js
│   ├── cloudinary.js
│   └── mailer.js
│
├── controller/
│   ├── authController.js
│   ├── userController.js
│   ├── postController.js
│   ├── commentController.js
│   └── savedPostController.js
│
├── middleware/
│   ├── logger.js
│   ├── errorHandler.js
│   ├── checkAuth.js
│   └── upload.js
│
├── models/
│   ├── User.js
│   ├── Post.js
│   ├── Comment.js
│   ├── SavedPost.js
│   └── PasswordReset.js
│
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── postRoutes.js
│   ├── commentRoutes.js
│   └── savedPostRoutes.js
│
├── server.js
├── package.json
├── .env
└── .gitignore
```

## Getting Started

Follow these steps to run the backend on your local machine.

### 1. Clone the repository

```bash
git clone https://github.com/Ganesh23-jsp/Blog_Application.git
```

### 2. Navigate to the backend folder

```bash
cd Blog_Application/Backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the Backend folder.

Add the following variables:

```env
PORT=5001

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_USER=your_gmail_address
EMAIL_APP_PASSWORD=your_gmail_app_password
```

Replace the placeholder values with your own credentials.

Make sure you never upload your `.env` file or expose your API keys, passwords, or secrets on GitHub.

### 5. Start the server

For development:

```bash
```

To start normally:

```bash
npm start
```

The server will run at:

```text
http://localhost:5001
```

You can check whether the backend is running by opening:

```text
http://localhost:5001/about
```

## API Endpoints

Base URL:

```text
http://localhost:5001
```

### Authentication – `/api/auth`

| Method | Endpoint           | Description                  |
| ------ | ------------------ | ---------------------------- |
| POST   | `/register`        | Register a new user          |
| POST   | `/login`           | Login with username or email |
| POST   | `/forgot-password` | Request password reset OTP   |
| POST   | `/verify-otp`      | Verify email OTP             |
| POST   | `/reset-password`  | Reset password               |

### User – `/api/users`

| Method | Endpoint           | Description                  |
| ------ | ------------------ | ---------------------------- |
| GET    | `/profile`         | Get logged-in user's profile |
| PUT    | `/profile`         | Update profile               |
| PUT    | `/change-password` | Change password              |

### Posts – `/api/posts`

| Method | Endpoint    | Description                |
| ------ | ----------- | -------------------------- |
| POST   | `/`         | Create a post              |
| GET    | `/`         | Get all posts              |
| GET    | `/my-posts` | Get logged-in user's posts |
| GET    | `/:id`      | Get a post by ID           |
| PUT    | `/:id`      | Update a post              |
| DELETE | `/:id`      | Delete a post              |
| PUT    | `/:id/like` | Increase post likes        |

### Comments – `/api/comments`

| Method | Endpoint      | Description             |
| ------ | ------------- | ----------------------- |
| POST   | `/:postId`    | Add a comment           |
| GET    | `/:postId`    | Get comments for a post |
| DELETE | `/:commentId` | Delete a comment        |

### Saved Posts – `/api/saved-posts`

| Method | Endpoint   | Description         |
| ------ | ---------- | ------------------- |
| POST   | `/:postId` | Save a post         |
| GET    | `/`        | Get saved posts     |
| DELETE | `/:postId` | Remove a saved post |

Protected endpoints require a JWT in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database Collections

The application uses the following MongoDB collections:

- **Users:** Stores account and profile information.
- **Posts:** Stores post content, image URLs, and like counts.
- **Comments:** Stores comments and their author references.
- **SavedPosts:** Stores the relationship between users and saved posts.
- **PasswordResets:** Stores OTP and password-reset verification data.

## Testing

I used Thunder Client to test the APIs during development.

Testing included:

- Registering and logging in with two different users.
- Checking authenticated profile access.
- Creating text and image posts.
- Retrieving posts and filtering posts by user.
- Testing likes and comments between users.
- Saving and removing posts.
- Testing email OTP delivery and password reset.

## Things I Learned

While building this backend, I got hands-on experience with:

- Structuring an Express application using routes, controllers, models, and middleware.
- Designing MongoDB schemas and connecting related collections using references.
- Implementing JWT authentication and authorization.
- Handling password hashing and verification.
- Uploading images to Cloudinary.
- Sending emails using Nodemailer and Gmail SMTP.
- Handling errors and validating API requests.
- Testing REST APIs with different user accounts.

## Future Improvements

Some things I would like to improve in future versions:

- Implement one-like-per-user functionality and unlike support.
- Add pagination and better post search.
- Add profile image upload.
- Add stronger request rate limiting and security protections.
- Improve validation and automated API testing.
- Connect the backend with a complete frontend application.

## Author

**Ganesh Gudipudi**
**Dasari Vinay**

---

This project is part of my journey in learning full-stack web development. I built it to understand backend development beyond basic CRUD operations and get practical experience working with authentication, databases, file uploads, and real-world API workflows.
