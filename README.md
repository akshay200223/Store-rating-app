# Store Rating App

A full-stack store rating platform where users can browse and rate stores. Built with React, Express.js and PostgreSQL.

## Features

- **3 user roles**: System Admin, Normal User, Store Owner
- Admins can manage users, stores and view all ratings
- Users can search stores, submit/modify ratings (1-5 stars)
- Store owners can view their ratings and average score
- Password change for all users
- Sortable tables, filterable listings
- Form validation (name 20-60 chars, password 8-16 chars with uppercase + special char)

## Tech Stack

- **Frontend**: React 18 + Vite, React Router, Axios
- **Backend**: Express.js, express-validator
- **Database**: PostgreSQL
- **Auth**: JWT + bcrypt

## Setup

### Database
1. Create a PostgreSQL database called `store_rating_db`
2. Run the schema file:
```bash
psql -U postgres -d store_rating_db -f server/schema.sql
```

### Backend
```bash
cd server
npm install
```
Edit `.env` with your database credentials, then:
```bash
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173`

### Default Admin Login
- Email: admin@storerating.com
- Password: Admin@1234

## Folder Structure
```
store-rating-app/
├── client/           # React frontend (Vite)
│   ├── src/
│   │   ├── pages/        # Login, Signup, dashboards
│   │   ├── components/   # Navbar, StoreTable, ProtectedRoute
│   │   └── services/     # Axios API layer
│   └── index.html
├── server/           # Express backend
│   ├── controllers/  # Business logic
│   ├── routes/       # API routes with validation
│   ├── models/       # DB queries
│   ├── middleware/    # Auth + role check
│   ├── config/       # DB connection
│   └── schema.sql    # Database tables
└── README.md
```
