# Personal Portfolio (Express + MongoDB)

Frontend: HTML/CSS/JS in `public/`. Backend: Express (`server.js`). Database: MongoDB (Mongoose).

## Run locally
1. `npm install`
2. Create a free MongoDB Atlas cluster (atlas: Database Access > add user; Network Access > allow 0.0.0.0/0), copy the connection string.
3. `cp .env.example .env` and fill in `MONGODB_URI` and `ADMIN_KEY`.
4. `npm run seed` (loads sample projects), then `npm run dev` and open http://localhost:3000

## API
| Method | Route | Auth |
|---|---|---|
| GET | /api/projects | public |
| POST | /api/projects | `x-admin-key` header |
| PUT / DELETE | /api/projects/:id | `x-admin-key` header |
| POST | /api/contact | public |

Add a project:
`curl -X POST $URL/api/projects -H "Content-Type: application/json" -H "x-admin-key: $ADMIN_KEY" -d '{"title":"X","description":"Y","tech":["Node.js"]}'`

## Deploy on Vercel
1. Push this folder to a GitHub repo.
2. vercel.com > Add New Project > import the repo (no build settings needed).
3. Add environment variables `MONGODB_URI` and `ADMIN_KEY`, then Deploy.
