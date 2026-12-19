# Architecture, Data Model, and API Plan

## System components

```mermaid
flowchart LR
  User[Guest or operator browser] -->|React routes and state| Web[Vite React application]
  Web -->|JSON, multipart uploads, Bearer JWT| API[Express API]
  API -->|Mongoose| DB[(MongoDB)]
  API -->|Checkout and signed webhook| Pay[Stripe]
  API -->|Optional email| SMTP[SMTP provider]
  API -->|Optional image storage| CDN[Cloudinary]
```

The client organizes public pages, booking pages, owner pages, and shared state in `client/src`. Express route modules map HTTP endpoints to controllers and middleware. Controllers enforce business rules and persist data through Mongoose. Authentication middleware verifies an HS256 JWT, reloads the account, and attaches its current database role to the request. Role middleware protects operator routes.

## Entity relationships

```mermaid
erDiagram
  USER ||--o{ HOTEL : owns
  HOTEL ||--o{ ROOM : lists
  USER ||--o{ BOOKING : makes
  HOTEL ||--o{ BOOKING : receives
  ROOM ||--o{ BOOKING : reserves
  USER {
    string _id PK
    string username
    string email
    string passwordHash
    string role
    string image
    string[] recentSearchedCities
  }
  HOTEL {
    ObjectId _id PK
    string owner FK
    string name
    string address
    string contact
    string city
  }
  ROOM {
    ObjectId _id PK
    string hotel FK
    string roomType
    number pricePerNight
    number maxGuests
    boolean isAvailable
    string[] images
    string[] amenities
  }
  BOOKING {
    ObjectId _id PK
    string user FK
    string hotel FK
    string room FK
    date checkInDate
    date checkOutDate
    number totalPrice
    string status
    boolean isPaid
  }
```

MongoDB references are string IDs for users and hotels/rooms as represented by the existing schemas. Mongoose `populate` resolves booking references for dashboards and receipts. A booking belongs to one user, one room, and one hotel.

## Booking and payment lifecycle

1. Client reads room data and checks a date range.
2. Authenticated booking request repeats availability and capacity validation on the API.
3. The API calculates the total from its room record, saves the booking, and returns its identifier.
4. For online payment, the API creates a Stripe Checkout session for that user's booking.
5. Stripe calls `/api/stripe`; the server verifies the webhook signature and updates the booking's paid state.
6. The user's booking history and the operator dashboard read the persisted status.

## Role and ownership matrix

| API group | Public | User | Hotel operator | Admin |
| --- | --- | --- | --- | --- |
| Room list/details and booked dates | Read | Read | Read | Read |
| Availability check | Check | Check | Check | Check |
| Create/read/cancel own booking | — | Yes | Yes | Yes |
| Booking payment | — | Own bookings | Own bookings | Own bookings |
| Hotel registration | — | Register own hotel | Existing hotel is retained | Register own hotel |
| Room management | — | — | Own hotel | Own hotel |
| Operator bookings/reports | — | — | Own hotel | Own hotel |

The API enforces roles at route boundaries and scopes room, booking, and report queries by authenticated owner or user IDs. Public account registration always creates a regular user; it never grants the owner or administrator role based on a claimed email address.

## REST API inventory

Authentication header for protected operations: `Authorization: Bearer <JWT>`.

| Method | Path | Access | Handler purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register or claim a legacy account and return JWT |
| POST | `/api/auth/login` | Public | Verify password and return JWT |
| GET | `/api/user` | User | Current role and recent searches |
| POST | `/api/user/store-recent-search` | User | Save recent city |
| GET | `/api/rooms` | Public | Search and list rooms |
| GET | `/api/rooms/:roomId` | Public | Read room details |
| GET | `/api/rooms/:roomId/booking-impact` | Owner/Admin | Check bookings before room deletion |
| POST | `/api/rooms` | Owner/Admin | Create room and upload images |
| GET | `/api/rooms/owner` | Owner/Admin | List own hotel rooms |
| POST | `/api/rooms/toggle-availability` | Owner/Admin | Change room availability |
| PUT | `/api/rooms/:roomId` | Owner/Admin | Update own room |
| DELETE | `/api/rooms/:roomId` | Owner/Admin | Remove own room |
| POST | `/api/hotels` | User | Register a hotel for the account |
| GET | `/api/hotels/owner` | Owner/Admin | Read own hotel |
| GET | `/api/bookings/booked-dates/:roomId` | Public | Read occupied dates |
| POST | `/api/bookings/check-availability` | Public | Check a date range |
| POST | `/api/bookings/book` | User | Create a reservation |
| GET | `/api/bookings/user` | User | List only own bookings |
| POST | `/api/bookings/stripe-payment` | User | Start checkout for own booking |
| DELETE | `/api/bookings/:bookingId` | User | Cancel own booking |
| GET | `/api/bookings/hotel` | Owner/Admin | List own hotel's bookings |
| PATCH | `/api/bookings/:bookingId/owner-action` | Owner/Admin | Update own hotel's booking |
| GET | `/api/reports` | Owner/Admin | Read own hotel's reports |
| GET | `/api/reports/export` | Owner/Admin | Export own hotel's report workbook |
| POST | `/api/stripe` | Stripe webhook | Verify payment and update booking |

## Production and secret handling

- The browser must never receive database, JWT, Stripe, SMTP, or Cloudinary secrets.
- Keep real values in `server/.env.local`, `client/.env.local` only for public client config, or hosting secret storage.
- Commit only `.env.example` files containing placeholders.
- Use a strong `JWT_SECRET` (32+ characters), HTTPS, exact `CLIENT_URL` values, MongoDB Atlas access rules, and Stripe webhook signing.
- Deployment configuration is in `client/vercel.json`, `server/vercel.json`, and `server/render.yaml`.
