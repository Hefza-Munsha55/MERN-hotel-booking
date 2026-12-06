
# MERN Hotel Booking Platform

A modern, scalable, and fully responsive hotel booking web application built with the MERN stack. It allows users to discover rooms, check availability, book stays in real-time, pay securely via Stripe, and manage all bookings from a personalized dashboard.

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.19-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Payment Flow](#payment-flow)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## Overview

This project is a full-stack hotel reservation system designed with a focus on performance, clean UI/UX, and secure payments. It solves real-world booking problems like date-based availability, secure checkout, booking management, and multi-currency support.

It is ideal for hotels, guest houses, resorts, and as a portfolio project for MERN stack developers.

**Live Demo:** 
**Repository:** https://github.com/Hefza-Munsha55/MERN-hotel-booking

---

## Key Features

### For Users
- Browse rooms with high-quality images, pricing, amenities, and guest capacity
- Advanced filtering by room type, price range, and number of guests
- Real-time availability check based on check-in and check-out dates
- Secure room booking with instant confirmation
- Stripe Checkout integration for safe online payments
- My Bookings dashboard to view Paid / Unpaid bookings
- Cancel unpaid bookings with one click
- Multi-language date formatting: English, Thai, Chinese, Japanese
- Multi-currency support
- Fully responsive design for mobile, tablet, and desktop

### For Admin / Hotel Owner
- Create, update, and delete rooms
- Manage room pricing, images, and availability
- View and manage all user bookings
- Track payment status in real-time

### Security & Performance
- Clerk Authentication with JWT token-based authorization
- Protected API routes for bookings and payments
- Optimized API calls with Axios interceptors
- Clean component-based React architecture

---

## Tech Stack

**Frontend:**
- React.js 18 + Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Hot Toast
- Clerk Authentication

**Backend:**
- Node.js
- Express.js
- MongoDB with Mongoose ODM
- Stripe API
- Clerk / JWT Authentication

**DevOps & Tools:**
- Git & GitHub
- Vercel (Frontend Deployment)
- Render / Railway (Backend Deployment)
- MongoDB Atlas (Cloud Database)

---

## System Architecture

Client (React + Vite)  -->  REST API (Node + Express)  -->  MongoDB Atlas

--> Stripe Checkout

--> Clerk Auth (JWT)

User Flow:
1. User signs in via Clerk
2. Browses rooms fetched from MongoDB
3. Selects dates and creates a booking
4. Pays via Stripe Checkout
5. Booking status updates to Paid and appears in My Bookings

---

## Project Structure

MERN-hotel-booking/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Title.jsx
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Rooms.jsx
│   │   │   ├── RoomDetails.jsx
│   │   │   └── MyBookings.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── bookingController.js
│   │   └── roomController.js
│   ├── models/
│   │   ├── Booking.js
│   │   └── Room.js
│   ├── routes/
│   │   ├── bookingRoutes.js
│   │   └── roomRoutes.js
│   ├── middleware/
│   │   └── auth.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md

---

## Getting Started

### Prerequisites
Make sure you have installed:
- Node.js v18 or above
- npm or yarn
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/MERN-hotel-booking.git
cd MERN-hotel-booking
### 2. Install Frontend Dependencies
cd client
npm install
### 3. Install Backend Dependencies
cd ../server
npm install
### 4. Run the Application

Start Backend Server:
cd server
npm run dev
Start Frontend:
cd client
npm run dev
Open your browser and visit:
http://localhost:5173
---

## Environment Variables

### Server - `server/.env`
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
CLIENT_URL=http://localhost:5173
### Client - `client/.env`
VITE_API_URL=http://localhost:3000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_CURRENCY=$
---

## API Endpoints

### Rooms
Method | Endpoint | Description | Auth
GET | /api/rooms | Get all rooms | Public
GET | /api/rooms/:id | Get single room details | Public
POST | /api/rooms | Create new room | Admin
PUT | /api/rooms/:id | Update room | Admin
DELETE | /api/rooms/:id | Delete room | Admin
### Bookings
Method | Endpoint | Description | Auth
POST | /api/bookings/create | Create new booking | User
GET | /api/bookings/user | Get current user bookings | User
POST | /api/bookings/stripe-payment | Create Stripe payment session | User
DELETE | /api/bookings/:id | Cancel booking | User
---

## Payment Flow

1. User selects a room and chooses check-in / check-out dates.
2. Booking is created with status `Unpaid`.
3. User clicks *Pay Now* on the My Bookings page.
4. Backend creates a Stripe Checkout session and returns a payment URL.
5. User is redirected to Stripe for secure payment.
6. After successful payment, Stripe confirms and booking status updates to `Paid`.

---


## Deployment

*Frontend - Vercel:*
1. Import repository on Vercel
2. Set Root Directory to `client`
3. Add environment variables from `client/.env`
4. Deploy

*Backend - Render / Railway:*
1. Import repository
2. Set Root Directory to `server`
3. Add environment variables from `server/.env`
4. Deploy

*Database - MongoDB Atlas:*
1. Create a cluster on MongoDB Atlas
2. Whitelist IP `0.0.0.0/0` for deployment
3. Copy connection string to `MONGODB_URI`

---

## Contributing

Contributions are welcome. Please follow these steps:

1. Fork the repository
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to your branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

---

## Future Improvements

- [ ] Admin dashboard with analytics
- [ ] Email confirmation with Nodemailer
- [ ] Room reviews and ratings system
- [ ] Wishlist / Favorites feature
- [ ] Coupon and discount system
- [ ] Dark mode support

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Contact

*Your Name*
- GitHub: Hefza(https://github.com/Hefza-Munsha55)
- Email: hefzamunsha@gmail.com

If you find this project helpful, please give it a ⭐ star on GitHub. It motivates me to build more.
