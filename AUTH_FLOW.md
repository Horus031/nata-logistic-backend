# SQLite Authentication Flow - Complete Implementation

## Overview
This document outlines the complete authentication system migrated from Prisma to SQLite using better-sqlite3.

## Auth Flow Diagram

```
1. USER REGISTRATION
   POST /api/auth/register
   {email, password, fullName}
        ↓
   ✓ Check if user exists (SQLite query)
   ✓ Hash password with bcrypt
   ✓ Create user in SQLite
   ✓ Return success

2. USER LOGIN
   POST /api/auth/login
   {email, password}
        ↓
   ✓ Find user by email (SQLite query)
   ✓ Compare password with bcrypt
   ✓ Generate JWT tokens (access + refresh)
   ✓ Return tokens

3. PROTECTED ROUTES (JWT)
   GET /api/auth/get-info
   Header: Authorization: Bearer {accessToken}
        ↓
   ✓ Verify access token
   ✓ Extract userId from token
   ✓ Fetch user from SQLite
   ✓ Return user info

4. TOKEN REFRESH
   POST /api/auth/refresh-token
   {accessToken, refreshToken}
        ↓
   ✓ Verify both tokens
   ✓ Check tokens belong to same user
   ✓ Generate new token pair
   ✓ Return new tokens

5. GOOGLE OAuth (Passport)
   GET /api/auth/google
        ↓
   ✓ Redirect to Google login
   ✓ Google returns profile data
   ✓ Find or create user in SQLite
   ✓ Generate JWT tokens
   ✓ Redirect back to frontend with tokens
```

## Files Modified/Created

### 1. Database Connection
**File: `src/db/connect.js`** (NEW)
- Creates SQLite connection using better-sqlite3
- Enables foreign keys
- Exports db instance for use in other files

### 2. Google OAuth Strategy
**File: `src/common/passport/google-oauth20.passport.js`** (MODIFIED)
- Replaced Prisma with SQLite queries
- Finds or creates users in SQLite
- Handles OAuth callback

### 3. Authentication Service
**File: `src/services/auth.service.js`** (MODIFIED)
- Register: Creates user with hashed password
- Login: Validates credentials and generates tokens
- Get Info: Returns authenticated user
- Refresh Token: Issues new token pair

### 4. JWT Token Service
**File: `src/services/token.service.js`** (EXISTING)
- `createTokens()`: Generates access + refresh tokens
- `verifyAccessToken()`: Validates access token
- `verifyRefreshToken()`: Validates refresh token

### 5. Middleware
**File: `src/common/middlewares/protect.middleware.js`** (NEW)
- Verifies JWT in Authorization header
- Fetches user from SQLite
- Attaches user to request object

**File: `src/common/middlewares/check-permission.middleware.js`** (NEW)
- Validates user has required permissions
- Currently allows all authenticated users

### 6. Server Setup
**File: `server.js`** (MODIFIED)
- Added cors import
- Added passport strategy import
- Fixed httpServer → app

## Database Schema (SQLite)

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    role TEXT DEFAULT 'user',
    deleted_by INTEGER NOT NULL DEFAULT 0,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    deleted_at DATETIME NULL DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE roles (
    id INTEGER PRIMARY KEY,
    role_name TEXT NOT NULL,
    role_description TEXT,
    ...
);

CREATE TABLE permissions (
    id INTEGER PRIMARY KEY,
    permission_name TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    module TEXT NOT NULL,
    ...
);

CREATE TABLE role_permissions (
    id INTEGER PRIMARY KEY,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    permission_id INTEGER NOT NULL REFERENCES permissions(id),
    ...
);
```

## API Endpoints

### 1. Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}

Response 200:
{ "success": true, "message": "Register auth successfully" }
```

### 2. Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response 200:
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  },
  "message": "Login auth successfully"
}
```

### 3. Get User Info (Protected)
```
GET /api/auth/get-info
Authorization: Bearer {accessToken}

Response 200:
{
  "success": true,
  "data": {
    "id": 1,
    "full_name": "John Doe",
    "email": "user@example.com",
    "role": "user",
    ...
  },
  "message": "Get info successfully"
}
```

### 4. Refresh Token
```
POST /api/auth/refresh-token
Content-Type: application/json

{
  "accessToken": "old_token",
  "refreshToken": "refresh_token"
}

Response 200:
{
  "success": true,
  "data": {
    "accessToken": "new_token",
    "refreshToken": "new_refresh_token"
  },
  "message": "refreshToken auth successfully"
}
```

### 5. Google Login
```
GET /api/auth/google

→ Redirects to Google login
→ After Google auth, redirects to:
http://localhost:3000/login-callback?accessToken=...&refreshToken=...
```

## Environment Variables (.env)

```env
PORT=3000
NODE_ENV=development
DB_PATH=./db/app.db

# JWT Secrets
ACCESS_TOKEN_SECRET=your_access_secret_key
REFRESH_TOKEN_SECRET=your_refresh_secret_key

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Database (not used with SQLite)
DATABASE_URL=sqlite:./db/app.db
```

## Required Packages

```json
{
  "bcryptjs": "^3.0.3",
  "better-sqlite3": "^12.9.0",
  "cors": "^2.8.6",
  "dotenv": "^17.4.2",
  "express": "^5.2.1",
  "jsonwebtoken": "^9.0.3",
  "passport": "^0.7.0",
  "passport-google-oauth20": "^2.0.0"
}
```

Install missing packages:
```bash
npm install passport-google-oauth20
```

## Setup Instructions

1. **Initialize database**
```bash
npm run migrate
```

2. **Create .env file**
```bash
# Copy from .env.example and fill in values
cp .env.example .env
```

3. **Install packages**
```bash
npm install
```

4. **Start server**
```bash
npm start
# or
node server.js
```

## Security Notes

- ✅ Passwords hashed with bcrypt (salt rounds: 10)
- ✅ JWT tokens have expiration (Access: 500s, Refresh: 7d)
- ✅ Refresh tokens used for token rotation
- ✅ Protected routes require valid JWT
- ⚠️ Store secrets in .env, never commit them
- ⚠️ Use HTTPS in production
- ⚠️ Add rate limiting for auth endpoints

## Testing

### 1. Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "fullName": "Test User"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'
```

### 3. Get Info
```bash
curl http://localhost:3000/api/auth/get-info \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Common Issues & Solutions

### Issue: "User not exists" when registering
**Solution:** Email already exists in database. Use different email.

### Issue: "Invalid token" on protected routes
**Solution:** 
- Check Authorization header format: `Bearer {token}`
- Verify token hasn't expired
- Check ACCESS_TOKEN_SECRET matches

### Issue: Google OAuth fails
**Solution:**
- Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env
- Check callback URL matches Google Console settings
- Use http://localhost:3001 for local testing

### Issue: "TINYINT not supported"
**Solution:** Already fixed - all TINYINT converted to INTEGER for SQLite

## Next Steps

1. Add role-based access control (RBAC) in checkPermission middleware
2. Implement token blacklisting for logout
3. Add email verification for registration
4. Add password reset functionality
5. Add MFA (Multi-Factor Authentication)
6. Add rate limiting
7. Add session management
