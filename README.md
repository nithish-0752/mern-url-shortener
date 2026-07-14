# MERN Stack URL Shortener

A full-featured URL shortener built with MongoDB, Express, React, and Node.js.

## Features
- User registration with email verification (Nodemailer)
- JWT-based authentication with bcrypt password hashing
- Forgot / reset password flow with expiring tokens
- Create short URLs (auto-generated or custom code)
- Redirect short URLs with click tracking (IP, user agent, referrer, timestamp)
- Dashboard with daily (14-day) and monthly (12-month) click charts via Chart.js
- Enable/disable and delete short URLs
- Fully responsive Bootstrap UI
- JWT-protected API routes

## Project Structure
```
mern-url-shortener/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── urlController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Url.js
│   │   └── PasswordResetToken.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── urlRoutes.js
│   ├── utils/sendEmail.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── api/axios.js
    │   ├── context/AuthContext.js
    │   ├── components/ (Navbar, PrivateRoute, UrlChart)
    │   ├── pages/ (Register, Login, ForgotPassword, ResetPassword, VerifyEmail, Dashboard)
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── .env.example
```

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env   # fill in MongoDB URI, JWT secret, SMTP credentials
npm install
npm run dev             # requires nodemon (dev dependency)
```
The API runs on `http://localhost:5000` by default. The health check is at `GET /api/health`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env   # points to the backend API
npm install
npm start
```
The app runs on `http://localhost:3000`.

### 3. MongoDB
Run a local MongoDB instance (or use MongoDB Atlas) and set `MONGO_URI` in `backend/.env` accordingly.

### 4. Email (Nodemailer)
Use any SMTP provider (Gmail App Password, Mailtrap for testing, SendGrid, etc.) and set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` in `backend/.env`.

## API Overview

| Method | Endpoint                              | Access  | Description                    |
|--------|----------------------------------------|---------|---------------------------------|
| POST   | /api/auth/register                    | Public  | Register + send verification email |
| GET    | /api/auth/verify-email/:token         | Public  | Verify email address           |
| POST   | /api/auth/resend-verification         | Public  | Resend verification email      |
| POST   | /api/auth/login                       | Public  | Login, returns JWT             |
| GET    | /api/auth/me                          | Private | Get current user profile       |
| POST   | /api/auth/forgot-password             | Public  | Request password reset email   |
| POST   | /api/auth/reset-password/:token       | Public  | Reset password with token      |
| POST   | /api/urls                             | Private | Create a short URL             |
| GET    | /api/urls                             | Private | List user's URLs               |
| GET    | /api/urls/analytics/summary           | Private | Aggregated daily/monthly stats |
| GET    | /api/urls/:id                         | Private | Get single URL details         |
| PATCH  | /api/urls/:id/toggle                  | Private | Enable/disable a URL           |
| DELETE | /api/urls/:id                         | Private | Delete a URL                   |
| GET    | /:shortCode                           | Public  | Redirect to original URL       |

## Notes
- Passwords are hashed with bcrypt (10 salt rounds) before storage.
- Verification and password-reset tokens are stored hashed (SHA-256) in the database; only the raw token is emailed to the user.
- Password reset tokens expire after 1 hour and are single-use; a MongoDB TTL index also auto-cleans expired documents.
- Rate limiting is applied to sensitive auth endpoints to reduce brute-force risk.
