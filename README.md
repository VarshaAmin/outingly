#  Outingly – Discover Experiences. Create Memories.

**Outingly** is a full-stack experience discovery and booking platform built using the MERN stack. It allows users to explore experiences across different cities, make bookings, manage reservations, and discover new activities.

The application also includes an admin dashboard for managing experiences, users, and bookings.

## 🌍 Project Overview

Outingly brings travel and experiences together through a modern, responsive interface and a full-stack booking system.

## ✨ Features

### User Features
- User registration and login
- JWT-based authentication
- Browse available experiences
- Search experiences by name
- Filter experiences by city
- Sort by price and rating
- View experience details
- Book experiences with guest selection
- Calculate booking prices automatically
- View personal bookings
- Cancel bookings

### Admin Features
- Admin dashboard
- View booking statistics
- Manage all bookings
- Update booking statuses
- Search, filter, sort and paginate bookings
- Export booking data to CSV
- View registered users
- Add, edit and delete experiences

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Postman, Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| End-to-End Testing | Playwright |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ Project Structure

```text
outingly/
│
├── backend/
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Experience.js
│   │   └── User.js
│   │
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── videos/
│   ├── src/
│   │   ├── components/
│   │   ├── tests/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── e2e/
│   ├── package.json
│   └── playwright.config.js
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB running locally

### 1. Clone the repository

```bash
git clone https://github.com/VarshaAmin/outingly.git
```

### 2. Start the backend

```bash
cd outingly/backend
npm install
node server.js
```

Backend runs at:

`http://localhost:5000`

### 3. Start the frontend

Open another terminal:

```bash
cd outingly/frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

### 4. Open the application

Visit:

`http://localhost:5173`

## 🧪 Testing

### Backend API Tests

```bash
cd backend
npm test
```

### Frontend Unit Tests

```bash
cd frontend
npm run test:run
```

### End-to-End Tests

```bash
cd frontend
npm run test:e2e
```

The application includes backend API tests, frontend component tests, and Playwright end-to-end tests.

## 🔐 Security

- Password hashing using bcrypt
- JWT-based authentication
- Protected user routes
- Role-based admin authorization
- Environment files excluded using `.gitignore`

## 🚀 Future Enhancements

- Cloud deployment
- Payment gateway integration
- Booking confirmation emails
- Enhanced user profiles
- More advanced search and filtering

## 👩‍💻 Author

**Varsha Vasanth**

QA Automation Engineer | Full-Stack Development Enthusiast

GitHub: [@VarshaAmin](https://github.com/VarshaAmin)
Demo Videos: https://drive.google.com/drive/folders/18Ec-8TP-AfwpJVPFY4MiG-k-B1rM2fHw?usp=sharing
---

*Built with React, Node.js, Express and MongoDB.*
