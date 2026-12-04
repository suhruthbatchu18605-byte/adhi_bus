# 🚌 ABHI BUS – Bus Ticket Booking Platform

> A full-stack web application for searching bus routes, selecting live seats, booking tickets, and managing cancellations. Inspired by AbhiBus.

---

## 1. Project Introduction

**ABHI BUS** is an online bus reservation system designed to provide passengers with a seamless, user-friendly, and secure digital ticket booking experience. Passengers can search routes across cities, inspect real-time seat availability through an interactive bus seat layout, book tickets with instant confirmation, and cancel bookings with automated seat release back into inventory.

---

## 2. Project Objectives

- **Digitized Ticket Booking**: Eliminate manual paper ticketing and enable round-the-clock booking.
- **Real-Time Seat Inventory**: Prevent double booking through transactional database locks (`BEGIN...COMMIT`) and live seat mapping.
- **Secure Authentication**: Protect user accounts and personal booking records using bcrypt password hashing and JSON Web Tokens (JWT).
- **Responsive & Modern UI**: Deliver an intuitive user interface inspired by commercial platforms with a modern dark navy and orange theme.
- **Automated Seat Management**: Provide immediate seat release when a confirmed booking is cancelled.

---

## 3. Technologies Used

| Tier | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite | Component-driven single-page architecture with fast hot-reloading. |
| **Routing** | React Router v7 | Declarative client-side routing and protected routes. |
| **Styling** | Vanilla CSS3 (Custom Design System) | Modern, responsive styling with Dark Navy, Vibrant Orange, and White. |
| **Backend** | Node.js + Express.js | RESTful API server handling route queries, auth, and booking transactions. |
| **Database** | PostgreSQL 16+ | Relational database handling acid-compliant booking transactions. |
| **Database GUI** | pgAdmin 4 | Schema inspection, query execution, and database maintenance. |
| **Authentication** | JWT (`jsonwebtoken`) | Stateless session authorization via `Bearer <token>` headers. |
| **Security** | `bcryptjs` | Salted password hashing (10 salt rounds). |
| **API Testing** | Postman | Verification of registration, login, seat availability, and cancellation. |

---

## 4. System Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   React + Vite Client                  │
│  [Home / Search] ── [Seat Layout] ── [Ticket & History] │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP JSON / JWT Bearer
                            ▼
┌────────────────────────────────────────────────────────┐
│                   Node.js / Express API                │
│   Auth Controller  │  Bus Controller  │  Booking Engine│
└───────────────────────────┬────────────────────────────┘
                            │ pg Pool Connection
                            ▼
┌────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                  │
│   users ── routes ── buses ── bookings ── booking_seats│
└────────────────────────────────────────────────────────┘
```

---

## 5. Database Structure (abhibus)

The PostgreSQL database `abhibus` contains 5 normalized tables:

### 1. `users`
- `user_id` (SERIAL, PRIMARY KEY)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `phone` (VARCHAR, UNIQUE)
- `password` (VARCHAR, Hashed with bcrypt)
- `created_at` (TIMESTAMP)

### 2. `buses`
- `bus_id` (SERIAL, PRIMARY KEY)
- `bus_name` (VARCHAR) - e.g., "ABHI BUS Express"
- `bus_number` (VARCHAR) - e.g., "ABH101"
- `bus_type` (VARCHAR) - e.g., "AC Sleeper"
- `total_seats` (INTEGER) - e.g., 40

### 3. `routes`
- `route_id` (SERIAL, PRIMARY KEY)
- `bus_id` (INTEGER, FOREIGN KEY -> `buses.bus_id`)
- `source` (VARCHAR) - e.g., "Chennai"
- `destination` (VARCHAR) - e.g., "Bangalore"
- `departure_time` (TIME) - e.g., "06:00:00"
- `arrival_time` (TIME) - e.g., "12:00:00"
- `fare` (NUMERIC) - e.g., 500.00

### 4. `bookings`
- `booking_id` (SERIAL, PRIMARY KEY)
- `user_id` (INTEGER, FOREIGN KEY -> `users.user_id`)
- `route_id` (INTEGER, FOREIGN KEY -> `routes.route_id`)
- `seats_booked` (INTEGER)
- `total_amount` (NUMERIC)
- `booking_date` (TIMESTAMP)
- `status` (VARCHAR: 'Confirmed' / 'Cancelled')

### 5. `booking_seats`
- `id` (SERIAL, PRIMARY KEY)
- `booking_id` (INTEGER, FOREIGN KEY -> `bookings.booking_id`)
- `route_id` (INTEGER, FOREIGN KEY -> `routes.route_id`)
- `seat_number` (VARCHAR) - e.g., '1A', '1B', '2A'
- `created_at` (TIMESTAMP)

---

## 6. API Endpoint Documentation

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Welcome health check route. |
| `GET` | `/buses` | Public | Returns all registered buses. |
| `GET` | `/routes` | Public | Returns all available routes with bus details. |
| `GET` | `/api/buses/search?source=X&destination=Y` | Public | Searches active routes matching source and destination. |
| `POST` | `/api/auth/register` | Public | Registers a new user with hashed password. |
| `POST` | `/api/auth/login` | Public | Verifies credentials and issues a JWT token. |
| `GET` | `/routes/:id/seats` | Public | Returns array of occupied seat numbers for a route. |
| `POST` | `/bookings` | Protected (JWT) | Validates seat availability and creates a booking transaction. |
| `GET` | `/my-bookings` | Protected (JWT) | Retrieves the authenticated user's booking history. |
| `PATCH` | `/bookings/:id/cancel` | Protected (JWT) | Cancels a booking and automatically deletes records from `booking_seats`. |

---

## 7. Frontend Features

1. **Brand Navigation Bar**:
   - Dynamic user greeting and Logout action when authenticated.
   - One-click links for Home, Bus Tickets, and My Bookings.
2. **Interactive Search & Popular Routes**:
   - Dual-city source and destination inputs with quick city-swap feature.
   - Instant search pills for popular corridors (Chennai → Bangalore, Bangalore → Hyderabad).
3. **Enhanced Bus Cards**:
   - Visual departure and arrival timings, duration indicator, bus type badge, seat capacity, and "Select Seats" action.
4. **Interactive Seat Selection Grid**:
   - Visual 2x2 sleeper/seater layout with Driver cabin, aisle, and seat numbers (`1A`, `1B`, `1C`, `1D`...).
   - Real-time seat legend: Available (white), Selected (accent orange), and Booked (grayed-out & disabled).
   - Dynamic total fare counter and seat chips with remove option.
5. **Secure UPI Payment Gateway**:
   - Integrated UPI checkout modal supporting:
     - **UPI Apps**: One-click pay with Google Pay, PhonePe, Paytm, and BHIM UPI.
     - **UPI ID / VPA**: Enter Virtual Payment Address with quick handle selectors (`@okhdfcbank`, `@okaxis`, `@paytm`, `@ybl`).
     - **Scan UPI QR Code**: Dynamic QR code with live countdown timer and simulated scanner approval.
   - Bank-grade simulated processing states with NPCI-style transaction reference generation.
6. **Digital E-Ticket & UPI Receipt**:
   - Formatted ticket with Booking ID, passenger info, bus name, timings, confirmed seats, and Total Fare.
   - Dedicated **UPI Payment Transaction Details** box displaying Payment Mode, UPI ID, and Transaction ID.
   - Built-in "Print Ticket & Receipt" functionality.
7. **My Bookings & One-Click Cancellation**:
   - Displays all historical bookings with status pills (`Confirmed` in green, `Cancelled` in red) and `⚡ UPI (Paid)` badge.
   - Cancellation confirmation modal to prevent accidental cancellations.
   - Real-time inventory release upon cancellation.

---

## 8. Installation & Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher) running on `localhost:5432`
- pgAdmin 4 for database inspection

### Step 1: Clone or Navigate to the Project Directory
```powershell
cd "c:\Users\B.suhruth\OneDrive\Desktop\adhi_bus - Copy"
```

### Step 2: Configure Backend Environment Variables
Ensure `backend/.env` exists with your local PostgreSQL credentials:
```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=abhibus
DB_PASSWORD=suhruth@2007
DB_PORT=5432
JWT_SECRET=replace_this_with_a_long_random_secret
PORT=5000
```

### Step 3: Install Dependencies
```powershell
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## 9. How to Run the Project

### Start the Backend Server (Terminal 1)
```powershell
cd backend
npm start
```
*Server will start on `http://localhost:5000` with confirmation: `PostgreSQL Connected Successfully`.*

### Start the React Frontend (Terminal 2)
```powershell
cd frontend
npm run dev
```
*Vite will start the client on `http://localhost:5173`.*

Open your web browser and navigate to `http://localhost:5173`.

---

## 10. End-to-End Testing Results

The complete user journey was verified with automated and manual integration testing:

```text
[PASS] 1. Search Buses (Chennai → Bangalore) -> Returns Route #7 (Fare: ₹500, Bus: ABHI BUS Express)
[PASS] 2. Query Occupied Seats -> Returns ['1A', '1B', '2A', '2B']
[PASS] 3. User Registration -> New user created with hashed password
[PASS] 4. User Login -> JWT token issued and stored in browser
[PASS] 5. Seat Selection -> Selected Seat 1C
[PASS] 6. Create Booking -> Booking created successfully (Booking ID: 10)
[PASS] 7. Verify My Bookings -> Confirmed booking displayed in booking history
[PASS] 8. Cancel Booking -> PATCH /bookings/10/cancel executed successfully
[PASS] 9. Seat Release Check -> Seat 1C immediately released back to available inventory
```

---

## 11. Screenshots Checklist for Project Submission

When compiling your college project report or presentation, capture these screenshots:

1. **pgAdmin 4 Database Tables**:
   - `users`, `buses`, `routes`, `bookings`, `booking_seats` table rows.
2. **Postman API Tests**:
   - `GET /api/buses/search` (Search buses).
   - `POST /api/auth/login` (Token generation).
   - `POST /bookings` (Booking creation with Bearer token).
3. **Web Application UI**:
   - **Home Page**: Hero banner and bus search bar.
   - **Bus Search Results**: Bus cards with departure/arrival times and fare.
   - **Login & Register Pages**: Clean authentication forms with validation.
   - **Seat Selection Interface**: Interactive 2x2 bus layout with selected and booked seats.
   - **UPI Payment Gateway**: Modal showing UPI Apps, UPI ID, and QR Code scan options.
   - **Booking Confirmation**: Generated E-Ticket with Booking ID, seat numbers, and UPI Transaction Receipt.
   - **My Bookings Page**: List of active bookings with the "Cancel Ticket" modal.
   - **Cancelled Status**: Red badge confirming cancellation and seat release.

---

## 12. Future Enhancements

- Integration with payment gateways (Razorpay / Stripe).
- Live bus GPS tracking on Google Maps.
- Automated SMS and Email ticket dispatch using Twilio or Nodemailer.
- Multiple boarding and dropping point selection along a route.
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/b0b27d70-b87f-4b76-8a5f-5b380e06db15" />
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/8ae02a68-858e-47aa-9789-1041f1986e79" />
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/7729c1f2-4d2f-46f5-bf04-7f0b5cfc984f" />
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/c3967c00-683f-4f7f-a9d6-473542deb58d" />
