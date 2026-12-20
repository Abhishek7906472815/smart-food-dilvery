# Smart Food Delivery Management System

A full-stack MERN starter project for a college submission. Includes a responsive food-ordering UI, JWT authentication, food menu API, cart, order placement, and MongoDB persistence.

## Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

## 1. Configure backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set your own MongoDB connection string and JWT secret:
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_DB_USER:YOUR_DB_PASSWORD@YOUR_CLUSTER.mongodb.net/fooddelivery
JWT_SECRET=replace_this_with_a_long_random_secret
```
Keep `.env` private. Never upload it to GitHub.

Start backend:
```bash
npm run dev
```
Backend runs at http://localhost:5000

## 2. Start frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in terminal (usually http://localhost:5173).

## Features
- Responsive landing page and food menu
- Search and category filters
- Add/remove cart items and quantity controls
- Register/login with hashed passwords and JWT
- Place orders and save them in MongoDB
- View your recent orders
- Demo food menu is available even before database seeding; orders require MongoDB connection

## GitHub upload
Create a new **public or private** repository on GitHub. Upload the project files/folders, but do not upload `.env`, `node_modules`, or build output. `.gitignore` is included.

## Important
This is a working MVP, not a production Swiggy/Zomato clone. Real payment gateway, restaurant partner dashboard, delivery-partner live GPS tracking, and Socket.IO tracking are future extensions. Do not claim those are implemented until added and tested.
