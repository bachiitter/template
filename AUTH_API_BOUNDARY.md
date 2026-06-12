# Auth and API boundary

This project keeps authentication and application API work in separate Workers.

The Auth Worker owns identity and session lifecycle. The API Worker owns typed application data through tRPC. Shared code lives in `@template/core` so both Workers can use the same session, database, and validation logic.

## Auth Worker

Use the Auth Worker for anything that creates, changes, verifies, or destroys authentication state.

- `GET /auth/google/authorize`
- `GET /auth/google/callback`
- `POST /auth/logout`
- `POST /auth/logout-all`
- `GET /auth/session` or `GET /auth/me`
- `GET /auth/sessions`
- `DELETE /auth/sessions/:sessionId`
- `DELETE /auth/sessions/current`
- `DELETE /auth/sessions`
- OAuth state cookie handling
- PKCE code verifier cookie handling
- session cookie creation and deletion
- user/account creation during OAuth callback
- session revocation in `SessionKv`
- email verification flows
- email change verification flows
- password reset or password change flows, if passwords are added
- OTP login flows, if added
- passkey registration and login flows, if added
- auth provider linking and unlinking

Session list and revoke endpoints belong here. Even if the UI is an account settings page, these operations are still auth infrastructure.

The Auth Worker should use:

- `SessionKv`
- `Database`
- auth provider secrets such as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- shared auth/session helpers from `@template/core`

## API Worker

Use the API Worker for tRPC and application data. It should validate the existing session cookie for protected procedures, but it should not own login redirects or session lifecycle operations.

- `POST /api/trpc/*`
- `GET /api/trpc/*`
- `auth.me` or `session.current`, if the app wants session state through tRPC
- `user.profile`
- `user.updateProfile`
- account preferences
- dashboard data
- app-specific queries and mutations
- organization, team, or project CRUD
- billing/subscription reads and app-facing billing actions
- protected business logic
- role and permission checks for app features
- admin-only app procedures
- file metadata APIs, if needed

The API Worker should use:

- `SessionKv` for validating the session cookie
- `Database`
- app resources such as buckets, queues, and durable objects
- the tRPC router, context, and procedures

## Shared core

Put reusable code in `@template/core` so the Workers stay thin.

- `SessionManager`
- `AUTH_COOKIE_NAMES`
- auth provider helpers such as `Google`
- database schema
- database client helpers
- tRPC router types
- `publicProcedure`
- `protectedProcedure`
- shared validation schemas
- shared error helpers
- user/account/session domain functions

## Frontend app

The frontend should call the Worker that owns the operation.

- login button links to `/auth/google/authorize`
- logout button posts to `/auth/logout`
- session management screens call `/auth/sessions` endpoints
- tRPC client points to `/api/trpc`
- tRPC fetch uses `credentials: 'include'`
- authenticated route guards call `auth.me`, `session.current`, or `/auth/session`
- unauthenticated users redirect to `/sign-in`
- signed-in users should not stay on auth pages

## Rule of thumb

Auth Worker answers: who is this user, and can we create, change, or delete their session?

API Worker answers: given this authenticated user, what app data can they read or change?

Shared core answers: what reusable code do both Workers need?

## Recommended routing

Prefer same-origin routing in production:

```txt
app.example.com/             -> StaticSite app
app.example.com/auth/*       -> Auth Worker
app.example.com/api/trpc/*   -> API Worker
```

This keeps cookies simple. The Auth Worker can set an `HttpOnly` session cookie on the app origin, and the API Worker receives that cookie when the frontend calls `/api/trpc`.

Avoid relying on separate public Worker URLs for cookie auth in production. Cross-origin cookies require stricter CORS setup and are easier to misconfigure.
