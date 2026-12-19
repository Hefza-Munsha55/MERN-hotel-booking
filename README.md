# Bupatara Chiangmai Hotel Management

A MERN hotel booking platform for browsing rooms, checking date availability, reserving stays, paying through Stripe Checkout, and managing hotel inventory and reservations.

## Features

- Responsive React application with room search, filters, details, favorites, and localization.
- Email and password registration and login. Passwords are hashed with bcryptjs and API sessions use signed JWTs.
- Role based access for guests (`user`), hotel operators (`hotelOwner` / provider), and administrators (`admin`).
- Room availability checks and bookings tied to the signed in account.
- Booking history, cancellations, hotel operations dashboard, and Excel reports.
- Stripe Checkout and signed Stripe webhook processing.
- MongoDB persistence through Mongoose models and relationships.

## Architecture and requirements

See [the architecture, schema, roles, API plan, and quality requirements](docs/architecture.md) and [the project requirements analysis](docs/requirements.md). The importable Postman test suite is in [postman/Bupatara-Hotel-API.postman_collection.json](postman/Bupatara-Hotel-API.postman_collection.json).

```mermaid
flowchart LR
  Browser[React + Vite] -->|HTTPS / JSON / JWT| API[Express REST API]
  API --> DB[(MongoDB Atlas)]
  API --> Stripe[Stripe Checkout + webhook]
  API --> Mail[Nodemailer SMTP]
  API --> Images[Cloudinary]
```

## Project structure

```text
client/       React pages, components, context, styling, and Vite configuration
server/       Express app, routes, controllers, middleware, Mongoose models
docs/         Requirements analysis and architecture/schema documentation
postman/      API collection with functional checks
```

## Run locally

Requirements: Node.js 20 or newer, npm, and MongoDB Atlas or a local MongoDB instance.

1. Install the client and server packages:

   ```sh
   cd client && npm install
   cd ../server && npm install
   ```

2. Copy `server/.env.example` to `server/.env.local` and set the required values. Copy `client/.env.example` to `client/.env.local` if the API is not on `http://localhost:3000`.
3. Start the API from `server/` with `npm start`.
4. Start Vite from `client/` with `npm run dev` and open `http://localhost:5173`.

The Vite development proxy forwards `/api` requests to port 3000. `.env.local` files are ignored by Git. Never put private values in a `VITE_` variable or commit an environment file.

## Environment variables

### Server

| Name | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Random secret of at least 32 characters used to sign tokens |
| `PORT` | No | API port; defaults to `3000` |
| `CLIENT_URL` | Production | Comma separated allowed frontend origins for CORS |
| `STRIPE_SECRET_KEY` | For online payments | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | For online payments | Stripe webhook signing secret |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Persistent room image hosting |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SENDER_EMAIL` | Optional | Booking and cancellation emails |

### Client

`VITE_BACKEND_URL` is optional. Leave it unset for the local Vite proxy, or point it at the deployed API origin. `VITE_` variables are public in the browser bundle and must not contain secrets.

## Authentication and access control

Passwords are hashed using bcryptjs (12 rounds). The API issues HS256 JWTs that expire after seven days. Protected routes load the current user from MongoDB and check the stored role on every request.

| Role | Access |
| --- | --- |
| `user` | Room browsing, own bookings, checkout, and cancellation |
| `hotelOwner` | User access plus the operator's own rooms, bookings, and reports |
| `admin` | Operator routes; provision this role through a trusted database operation |

Any user can register a hotel to become a hotel operator. Create administrator accounts through a trusted database provisioning process; public registration cannot assign privileged roles. Owner data is always scoped to the authenticated user's hotel.

## API overview

All routes use the `/api` prefix. Protected requests use `Authorization: Bearer <JWT>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Sign in |
| GET | `/user` | User | Current role and recent searches |
| POST | `/user/store-recent-search` | User | Save a recent city |
| GET | `/rooms`, `/rooms/:roomId` | Public | Browse rooms |
| POST | `/hotels` | User | Register an operator hotel |
| GET | `/hotels/owner` | Owner/Admin | Get the current operator's hotel |
| POST, PUT, DELETE | `/rooms`, `/rooms/:roomId` | Owner/Admin | Manage rooms |
| GET | `/rooms/owner` | Owner/Admin | List own rooms |
| POST | `/bookings/check-availability` | Public | Check a stay date range |
| GET | `/bookings/booked-dates/:roomId` | Public | Read unavailable dates |
| POST | `/bookings/book` | User | Create reservation |
| GET | `/bookings/user` | User | List own reservations |
| POST | `/bookings/stripe-payment` | User | Start Stripe Checkout for own booking |
| DELETE | `/bookings/:bookingId` | User | Cancel own booking |
| GET | `/bookings/hotel` | Owner/Admin | List own hotel's bookings |
| PATCH | `/bookings/:bookingId/owner-action` | Owner/Admin | Update own hotel's booking |
| GET | `/reports`, `/reports/export` | Owner/Admin | View or export own hotel's reports |
| POST | `/stripe` | Stripe | Verify payment webhook and update booking |

## Testing and quality checks

Import the Postman collection and create an environment with `baseUrl` (default `http://localhost:3000`). The collection exercises public room reads, account registration/login, protected route denial, role denial, and authenticated booking history. Set up MongoDB and seed room data before running the complete booking flow.

Run the client production build and lint checks:

```sh
cd client
npm run build
npm run lint
```

Run server syntax checks:

```sh
cd server
node --check server.js
node --check controllers/authController.js
node --check middleware/authMiddleware.js
```

## Deployment

The client includes Vercel SPA rewrites; the server includes a Vercel function configuration and a Render Blueprint. To deploy the API on Vercel, create a Vercel project with the repository's `server` directory as its Root Directory. Add `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` in the Vercel project's Environment Variables. Set `CLIENT_URL` to the exact deployed frontend origin (or a comma-separated list of allowed origins). Add any integrations you use, such as Stripe, Cloudinary, or SMTP, as Vercel environment variables too. Vercel does not need a `.env` file or a `PORT` setting; `server.js` exports the Express app and only listens locally. Configure `VITE_BACKEND_URL` on the frontend to the deployed API origin, then deploy both projects and connect the API to MongoDB Atlas.

Live frontend URL: add after deployment.

Live backend API URL: add after deployment.

The deployment URLs cannot be filled in until the project is deployed to accounts you control.

## Screenshots

Add current application screenshots to `docs/screenshots/` and link them here after running the app with a populated database. Do not use placeholder or fabricated screenshots.

## Repository practice and originality

Keep credentials out of Git, write clear commits, and document meaningful changes. Use AI or other references for debugging and documentation support; review and understand all generated code before submitting it as your own work.
