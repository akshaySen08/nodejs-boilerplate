# MERN Backend Boilerplate

The Express + MongoDB half of a MERN app: JWT authentication, Zod validation, and two example resources (`goals` and `recipes`) scoped to the logged-in user. The React app is not included.

## Stack

Node.js 22.9+ (ES modules), Express 5, Mongoose 9, Zod 4, JSON Web Tokens, bcryptjs, Helmet, CORS, express-rate-limit. Tests use `node:test`, Supertest and an in-memory MongoDB.

## Getting started

```bash
npm install
cp .env.example .env   # then set MONGO_URI and JWT_SECRET
npm run dev
```

The API runs at `http://localhost:3000/api`. Check it with `GET /api/health`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start and restart on file changes |
| `npm start` | Start once, for production |
| `npm test` | Run the API tests (the first run downloads a MongoDB binary, several hundred MB) |

## Environment variables

Checked at startup by [src/config/env.js](src/config/env.js). The server exits with a list of problems if any are invalid.

| Name | Required | Default | Notes |
| --- | --- | --- | --- |
| `MONGO_URI` | yes | | `mongodb://` or `mongodb+srv://` |
| `JWT_SECRET` | yes | | At least 32 characters in production |
| `DB_NAME` | no | `boilerplate` | Overrides any database named in `MONGO_URI` |
| `NODE_ENV` | no | `development` | `development`, `production` or `test` |
| `PORT` | no | `3000` | |
| `JWT_EXPIRES_IN` | no | `3d` | Number followed by `s`, `m`, `h` or `d` |
| `CLIENT_ORIGIN` | no | `*` | Allowed CORS origins, comma separated. Set this in production |

## Project structure

```
src/
  server.js        connects to MongoDB, starts and stops the server
  app.js           Express app and global middleware
  config/          environment validation, database connection
  routes/          URL to middleware and controller mapping
  validators/      Zod schemas for request input
  middleware/      auth, validation, rate limit, errors
  controllers/     request handlers
  models/          Mongoose schemas
  utils/           AppError, JWT helpers
tests/             API tests
```

A request passes through: route → `protect` (private routes) → `validate` → controller → model. Anything thrown along the way ends up in the error handler.

## API

Private routes need the header `Authorization: Bearer <token>`.

| Method | Path | Access | Body |
| --- | --- | --- | --- |
| GET | `/api/health` | public | |
| POST | `/api/users` | public | `name`, `email`, `password` (8+ characters) |
| POST | `/api/users/login` | public | `email`, `password` |
| GET | `/api/users/me` | private | |
| GET | `/api/goals` | private | |
| POST | `/api/goals` | private | `text` |
| GET | `/api/goals/:id` | private | |
| PATCH | `/api/goals/:id` | private | `text` |
| DELETE | `/api/goals/:id` | private | |
| GET | `/api/recipes` | private | |
| POST | `/api/recipes` | private | one recipe, or an array of up to 100 |
| GET | `/api/recipes/:id` | private | |
| PATCH | `/api/recipes/:id` | private | any of `description`, `imagePath`, `ingredients` |
| DELETE | `/api/recipes/:id` | private | |

A recipe looks like this:

```json
{
    "description": "Toast",
    "imagePath": "toast.png",
    "ingredients": [{ "name": "bread", "amount": 2 }]
}
```

Register and login share a limit of 20 requests per 15 minutes per IP address.

### Responses

Success:

```json
{ "success": true, "message": "Logged in", "data": { "user": {}, "token": "..." } }
```

`message` is omitted on reads. Failure:

```json
{
    "success": false,
    "message": "Validation failed",
    "errors": [{ "field": "email", "message": "Invalid email" }]
}
```

`errors` appears for validation failures. A `stack` field is added unless `NODE_ENV=production`.

| Status | Meaning |
| --- | --- |
| 400 | Invalid input |
| 401 | Missing or bad token, or wrong credentials |
| 404 | No such route, or no such record belonging to you |
| 409 | Already exists |
| 429 | Too many attempts |
| 500 | Server error (details hidden in production) |

## Calling it from React

```js
const res = await fetch(`${import.meta.env.VITE_API_URL}/goals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text: 'Ship it' }),
})
const { success, data, message, errors } = await res.json()
```

With `VITE_API_URL=http://localhost:3000/api`, and `CLIENT_ORIGIN` set to your React dev server (Vite uses `http://localhost:5173`).

## Using this for a new project

1. Copy the repo without `.git` and `node_modules`, then run `git init`.
2. Change `name` in `package.json`, `DB_NAME` and `JWT_SECRET`.
3. Remove the example resources you don't need: the model, validator, controller and route files, the line in `src/routes/index.js`, and their entry in `tests/api.test.js`.

### Adding a resource

Using `goal` as the template:

1. `src/models/<name>.model.js`: include a `user` field so records have an owner.
2. `src/validators/<name>.validator.js`: a create schema, and an update schema made with `toUpdateSchema`.
3. `src/controllers/<name>.controller.js`: filter every query by `req.user._id`.
4. `src/routes/<name>.routes.js`, then register it in `src/routes/index.js`.
5. Add it to the `resources` object in `tests/api.test.js`.

In Express 5, errors thrown in `async` handlers reach the error handler on their own, so no wrapper is needed. Use `throw new AppError(status, message)`.

## Before deploying

- Set `NODE_ENV=production`, a long random `JWT_SECRET` and your real `CLIENT_ORIGIN`.
- Behind a proxy or load balancer, set `app.set('trust proxy', 1)` in `src/app.js`, or the rate limit will treat all users as one.

## Not included

- Forgot and reset password (needs an email provider)
- Refresh tokens and token revocation: a token stays valid until it expires or the account is deleted
- Pagination on list routes

## Upgrading from version 1

- `/api/recipe` is now `/api/recipes`; create with `POST` instead of `PUT`.
- Updates use `PATCH` instead of `PUT`.
- All responses use the `success` / `message` / `data` shape.
- Wrong credentials return 401, duplicates 409, and other users' records 404.
- Emails are stored and matched in lowercase. Lowercase any existing mixed-case emails in the database, or those accounts cannot log in.
- Recipes saved without a `user` field are not returned until one is added.

## License

MIT
