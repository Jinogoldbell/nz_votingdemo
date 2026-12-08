# NZ Voting Demo (MERN) — EDUCATIONAL ONLY

An educational portfolio project using React, Express, Node.js, and MongoDB. Voters submit one vote for a fictional party. Administrators can add parties and view vote counts and the leading/winning party.
All parties and results are fictional. This project is not affiliated with the NZ Electoral Commission and must never be used for a real election.

## Features
- Account registration and sign-in using an HTTP-only JWT cookie
- Fictional seed data for parties and an open demo election
- One party vote per eligible account and election
- Admin-only party management and live vote counts
- Admin dashboard shows the current leader or winner, including ties
- Public results endpoint only returns results after an election is closed and results are published
- Anonymous ballot records kept separate from voter participation records
- Responsive React interface for account creation, voting, and viewing published results

## Requirements
- Node.js 18 or newer
- MongoDB running as a replica set (required for transactional ballot submission). MongoDB Atlas works, or run local MongoDB with `mongod --replSet rs0` and initialize it once with `mongosh --eval "rs.initiate()"`.

## Run the server
```bash
cd server
# Ensure server/.env contains MONGO_URI, JWT_SECRET, CLIENT_URL, and PORT.
npm install
npm run seed
npm run dev
```

## Run the client
In another terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. The client `.env` is configured for `http://localhost:5000/api`; change `VITE_API_URL` there if your API runs elsewhere.

## API overview
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a demo voter account |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed in | Return the current account |
| POST | `/api/auth/logout` | Public | Clear the session cookie |
| GET | `/api/electorates` | Public | List fictional electorates |
| GET | `/api/elections` | Public | List demo elections |
| GET | `/api/elections/:id/ballot` | Signed in | Load the parties available in an open election |
| POST | `/api/elections/:id/ballot` | Signed in | Submit one party vote |
| GET | `/api/elections/:id/results` | Public | Read results only after publication |
| GET | `/api/admin/dashboard` | Admin | View vote counts and current winner for each election |
| POST | `/api/admin/parties` | Admin | Add a party to the demo |

## Set up an administrator
1. Register an account through the client.
2. From the `server` directory, promote that account using its email:
   ```bash
   npm run promote-admin -- admin@example.com
   ```
3. Sign out and sign back in. The **Admin** link opens the party management and results dashboard.

The promotion command only updates the matching account's role; public registration never accepts an admin role.

### Publishing demo results
The admin dashboard can see current vote counts and the current leader while an election is open. Public results are withheld until the election is closed and `resultsPublished` is set to `true` in MongoDB.

## Ballot data model
`Ballot` deliberately has no `userId`; `Participation` stores `userId + electionId` with a unique index to prevent repeat submissions. This separation is a learning example, **not a guarantee of ballot secrecy or an election-grade security design**. The winner shown is a simple vote-count leader, not an official MMP seat calculation. Do not collect real voter information or use this application for real voting.
