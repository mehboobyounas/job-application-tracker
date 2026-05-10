# Job Application Tracker

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application designed to help job seekers efficiently manage, track, and organize their job applications. Built with a modern UI using **Vite**, **Tailwind CSS**, and **Recharts**.

---

## Features

### Job Seeker (User)

- **Authentication** — Register, login, and logout with JWT-based security
- **Dashboard** — Visual overview with stat cards, area charts, pie charts, and recent activity
- **Job Applications** — Add, edit, delete, and track applications with status workflow (Applied → Screening → Interview → Offer / Rejected)
- **Search & Filter** — Search by company, position, or notes with status filtering and sorting
- **Reminders** — Set reminders for interviews, deadlines, and follow-ups on each application
- **Documents** — Upload, download, and manage resumes, cover letters, and other files
- **Notifications** — In-app notification system with read/unread tracking
- **Profile Management** — Update personal info, bio, career preferences, and password
- **Settings** — Configure notification preferences (email, in-app, frequency)

### Admin

- **Admin Dashboard** — System-wide metrics (total users, total applications, trends)
- **User Management** — View all registered users with application counts
- **Analytics Reports** — Generate visual reports (status distribution, monthly trends, top companies, success rate)

---

## Tech Stack

| Layer        | Technology                        |
| ------------ | --------------------------------- |
| Frontend     | React 19, Vite, Tailwind CSS v4   |
| Backend      | Node.js, Express.js               |
| Database     | MongoDB, Mongoose                 |
| Auth         | JWT (jsonwebtoken), bcryptjs       |
| Charts       | Recharts                          |
| File Upload  | Multer (local storage)            |
| Email        | Nodemailer (SMTP)                 |
| HTTP Client  | Axios                             |
| Notifications| react-hot-toast                   |
| Icons        | react-icons                       |

---

## Project Structure

```
job-tracker/
├── client/                          # React Frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/              # Sidebar, Header, AppLayout, ProtectedRoute
│   │   ├── context/                 # AuthContext (React Context)
│   │   ├── pages/
│   │   │   ├── auth/                # Login, Register
│   │   │   ├── user/                # Dashboard, Applications, Documents, Profile, etc.
│   │   │   └── admin/               # AdminDashboard, AdminUsers, AdminReports
│   │   ├── services/                # API service (Axios)
│   │   ├── utils/                   # Helper functions
│   │   ├── App.jsx                  # Root component with routes
│   │   ├── main.jsx                 # Entry point
│   │   └── index.css                # Tailwind CSS + custom styles
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Node.js Backend (Express)
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   ├── multer.js                # File upload config
│   │   └── email.js                 # Nodemailer config
│   ├── controllers/                 # Route handler logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── applicationController.js
│   │   ├── documentController.js
│   │   ├── notificationController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                  # JWT auth + admin guard
│   │   └── errorHandler.js          # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Application.js
│   │   ├── Document.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── documentRoutes.js
│   │   ├── notificationRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── seedAdmin.js             # Admin account seeder
│   ├── uploads/                     # Uploaded files directory
│   ├── server.js                    # Express entry point
│   ├── .env                         # Environment variables
│   └── package.json
│
├── .gitignore
├── package.json                     # Root scripts (concurrently)
└── README.md
```

---

## Prerequisites

Make sure you have the following installed on your system:

- **Node.js** (v18 or higher) — [Download](https://nodejs.org/)
- **MongoDB** (local or Atlas) — [Download](https://www.mongodb.com/try/download/community) or [Create Atlas Cluster](https://www.mongodb.com/atlas)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

---

## Installation & Setup

### Step 1 — Clone the Repository

```bash
git clone <repository-url>
cd job-tracker
```

### Step 2 — Install All Dependencies

Run the following command from the root directory to install dependencies for root, server, and client:

```bash
npm run install-all
```

Or install them individually:

```bash
# Root dependencies
npm install

# Server dependencies
cd server && npm install && cd ..

# Client dependencies
cd client && npm install && cd ..
```

### Step 3 — Configure Environment Variables

Open the server `.env` file and update the values:

```bash
# server/.env

# Server
PORT=5000
NODE_ENV=development

# MongoDB — Replace with your connection string
MONGO_URI=mongodb://localhost:27017/job-tracker

# JWT — Change this to a strong secret in production
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRE=7d

# Email (SMTP) — Replace with real credentials for email notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password_here
FROM_EMAIL=noreply@jobtracker.com
FROM_NAME=Job Application Tracker

# Admin Seed — Default admin credentials
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@jobtracker.com
ADMIN_PASSWORD=admin123456

# Client URL
CLIENT_URL=http://localhost:5173
```

> **Note:** If you're using **MongoDB Atlas**, replace `MONGO_URI` with your Atlas connection string:
> ```
> MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/job-tracker?retryWrites=true&w=majority
> ```

### Step 4 — Start MongoDB

If using **local MongoDB**, make sure it's running:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

If using **MongoDB Atlas**, skip this step — just ensure your connection string is correct in `.env`.

### Step 5 — Seed Admin Account

Run the seed script to create the default admin user:

```bash
cd server
npm run seed
cd ..
```

This creates an admin account with the credentials defined in your `.env` file.

### Step 6 — Start the Application

From the root directory, run both server and client simultaneously:

```bash
npm run dev
```

Or start them individually in separate terminals:

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

### Step 7 — Open in Browser

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **API Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## Default Credentials

| Role  | Email                  | Password     |
| ----- | ---------------------- | ------------ |
| Admin | admin@jobtracker.com   | admin123456  |
| User  | Register a new account | —            |

---

## API Endpoints

### Authentication
| Method | Endpoint              | Description          | Access  |
| ------ | --------------------- | -------------------- | ------- |
| POST   | `/api/auth/register`  | Register new user    | Public  |
| POST   | `/api/auth/login`     | Login user/admin     | Public  |
| GET    | `/api/auth/me`        | Get current user     | Private |

### User Profile
| Method | Endpoint                  | Description                    | Access  |
| ------ | ------------------------- | ------------------------------ | ------- |
| PUT    | `/api/users/profile`      | Update profile                 | Private |
| PUT    | `/api/users/notifications`| Update notification preferences| Private |

### Job Applications
| Method | Endpoint                                     | Description             | Access  |
| ------ | -------------------------------------------- | ----------------------- | ------- |
| GET    | `/api/applications`                           | Get all applications    | Private |
| GET    | `/api/applications/stats/dashboard`           | Get dashboard stats     | Private |
| GET    | `/api/applications/:id`                       | Get single application  | Private |
| POST   | `/api/applications`                           | Create application      | Private |
| PUT    | `/api/applications/:id`                       | Update application      | Private |
| DELETE | `/api/applications/:id`                       | Delete application      | Private |
| POST   | `/api/applications/:id/reminders`             | Add reminder            | Private |
| PUT    | `/api/applications/:id/reminders/:reminderId` | Toggle reminder         | Private |
| DELETE | `/api/applications/:id/reminders/:reminderId` | Delete reminder         | Private |

### Documents
| Method | Endpoint                       | Description        | Access  |
| ------ | ------------------------------ | ------------------ | ------- |
| GET    | `/api/documents`               | Get all documents  | Private |
| POST   | `/api/documents`               | Upload document    | Private |
| GET    | `/api/documents/:id/download`  | Download document  | Private |
| DELETE | `/api/documents/:id`           | Delete document    | Private |

### Notifications
| Method | Endpoint                        | Description           | Access  |
| ------ | ------------------------------- | --------------------- | ------- |
| GET    | `/api/notifications`            | Get all notifications | Private |
| PUT    | `/api/notifications/read-all`   | Mark all as read      | Private |
| PUT    | `/api/notifications/:id/read`   | Mark one as read      | Private |
| DELETE | `/api/notifications/:id`        | Delete notification   | Private |

### Admin
| Method | Endpoint              | Description           | Access     |
| ------ | --------------------- | --------------------- | ---------- |
| GET    | `/api/admin/stats`    | Get admin dashboard   | Admin Only |
| GET    | `/api/admin/users`    | Get all users         | Admin Only |
| GET    | `/api/admin/reports`  | Generate reports      | Admin Only |

---

## Available Scripts

### Root Directory
| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Start both server and client             |
| `npm run server`     | Start backend only                       |
| `npm run client`     | Start frontend only                      |
| `npm run install-all`| Install all dependencies                 |

### Server Directory
| Command          | Description                    |
| ---------------- | ------------------------------ |
| `npm run dev`    | Start server with nodemon      |
| `npm start`      | Start server (production)      |
| `npm run seed`   | Seed admin account             |

### Client Directory
| Command          | Description                    |
| ---------------- | ------------------------------ |
| `npm run dev`    | Start Vite dev server          |
| `npm run build`  | Build for production           |
| `npm run preview`| Preview production build       |

---

## Application Status Workflow

```
Applied  →  Screening  →  Interview  →  Offer
                                     →  Rejected
```

Each status is color-coded throughout the application:
- **Applied** — Blue
- **Screening** — Amber/Yellow
- **Interview** — Purple
- **Offer** — Green
- **Rejected** — Red

---

## File Upload

- **Storage:** Local file system (`server/uploads/`)
- **Max Size:** 5 MB per file
- **Allowed Types:** PDF, DOC, DOCX, JPG, PNG, TXT
- Files are stored with unique hashed names for security

---

## Troubleshooting

| Issue                              | Solution                                                       |
| ---------------------------------- | -------------------------------------------------------------- |
| MongoDB connection failed          | Ensure MongoDB is running locally or Atlas URI is correct       |
| Port already in use                | Change `PORT` in `.env` or kill the process using the port      |
| CORS errors                        | Ensure `CLIENT_URL` in `.env` matches your frontend URL         |
| Email not sending                  | Replace SMTP placeholder values with real credentials           |
| Admin login not working            | Run `cd server && npm run seed` to create the admin account     |
| Build fails                        | Delete `node_modules` and run `npm run install-all` again       |

---

## License

This project is developed as a **Final Year University Project** (Group ID: F25PROJECTCD5FF).

**Supervisor:** Dr. Nida Anwar

---

> Built with the MERN Stack (MongoDB, Express.js, React, Node.js)
