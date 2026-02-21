# Smart Canteen - Full Stack Real-Time Food Ordering & Management System

## Overview
Smart Canteen is a modern web application designed to digitize the canteen workflow, featuring online ordering, real-time tracking, and stock management.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express.js, MongoDB
- **Real-time**: Socket.io
- **Authentication**: JWT

## Prerequisites
- Node.js (v14+)
- MongoDB (running locally on port 27017)

## Setup Instructions

### 1. Backend Setup
Navigate to the `server` directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in `server/` with the following content (already created):
```env
MONGO_URI=mongodb://localhost:27017/smartcanteen
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
```

Seed the database with initial menu items:
```bash
node seeder.js
```

Start the backend server:
```bash
npm start
```
The server will run on `http://localhost:5000`.

### 2. Frontend Setup
Navigate to the `client` directory and install dependencies:
```bash
cd client
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The application will run on `http://localhost:5173`.

## Features Implemented
- **User Authentication**: Register and Login with JWT.
- **Menu Browsing**: View available items (fetched from backend).
- **Cart Management**: Add items to cart (local storage persistence).
- **Backend Logic**: Order creation, stock management, loyalty points update.
- **Real-time**: Socket.io integration ready on backend.

## Next Steps
- Implement Checkout/Payment UI.
- Create Admin Dashboard for order management.
- Integrate real-time notifications on frontend.
