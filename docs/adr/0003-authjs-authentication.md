# 0003 – Auth.js for authentication (not Supabase Auth)

**Status:** Accepted

## Context
There are exactly two fixed user accounts, no public sign-up and no roles. Every page requires login, and key
actions must record which user performed them.

## Decision
Use Auth.js (NextAuth) with a username/password credentials provider. Passwords are stored hashed in our own
`User` table; accounts are created by a seed script.

## Consequences
- User data lives in our database next to the business data, so "who did it" is a plain foreign key.
- No dependency on Supabase's auth service or its client SDK.
- We own password hashing and login-rate concerns ourselves.
