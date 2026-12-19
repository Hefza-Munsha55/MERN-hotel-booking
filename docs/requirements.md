# Project Requirements Analysis

## Problem statement

Guests need one place to discover hotel rooms, compare prices and amenities, check date availability, reserve and pay for a stay, and review their reservations. Hotel operators need to manage rooms, availability, booking status, and business reports. The application provides those workflows through a React client, an Express API, and MongoDB.

## Users and permissions

| Role | Goals | Permissions |
| --- | --- | --- |
| Guest / user | Find and reserve a room | Browse public listings; manage only their own bookings and payments |
| Hotel operator / provider | Operate a registered hotel | Manage rooms, availability, bookings, and reports scoped to their own hotel |
| Administrator | Operate a configured administrator account | Passes operator route checks; hotel records remain scoped to the administrator's own hotel in the current implementation |

Hotel operators register through the hotel registration flow. Administrators are provisioned through a trusted database operation; public sign-up cannot assign privileged roles.

## Functional requirements

1. Account registration validates name, email, and password; login verifies the password and issues a time limited token.
2. Public visitors can list rooms, read room details, check availability, and view booked dates.
3. Signed in users can create reservations, view their own booking history, pay their own reservations, and cancel their own reservations.
4. Hotel operators can create, edit, toggle availability, and remove rooms belonging to their hotel.
5. Hotel operators can view and update only their hotel's bookings and export its reports.
6. Stripe webhooks verify the signature before updating payment status.
7. API validation and error middleware return useful HTTP status codes without leaking production stack traces.

## Non-functional requirements

- Responsive client experience for mobile, tablet, and desktop.
- MongoDB persistence with explicit schema validation and entity references.
- Bcrypt password hashing, signed JWT authorization, role checks, ownership checks, and protected secrets.
- CORS is limited to configured client origins in production.
- Configurable deployment with environment variables; secrets stay in ignored local files or hosting secret stores.
- Clear documentation, API tests, architecture and schema references, and understandable error feedback.

## Business rules

- Check-out must be after check-in; guest count must be within room capacity.
- A room cannot be booked for overlapping active date ranges.
- Booking totals are calculated by the API from room price and number of nights.
- Users can act only on bookings whose `user` reference matches their account.
- Operator actions must target a hotel owned by the authenticated account.
- Cancelled bookings no longer block the dates; paid bookings record refund state when cancelled.

## Scope and known integration requirements

The project contains the booking and Stripe Checkout workflows, but the external services require configuration. A real deployment also needs MongoDB Atlas, Stripe webhook configuration, and hosting accounts. Live URLs and live test results must be recorded after deploying to those accounts.
