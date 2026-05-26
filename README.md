# University Online Admission Management System

A high-fidelity, responsive, and secure Web-based Admission Management System designed for candidate registrations, admission applications, status tracking, and administrator review controls.

Built with a modern full-stack architecture using **React (Vite) + Tailwind CSS v4** on the frontend, **Node.js (Express.js) + MySQL** on the backend, and secured via **JWT Role-Based Access Control (RBAC)**.

---

## 🛠️ Technology Stack

- **Frontend:** React.js (Vite), Axios, Tailwind CSS v4, React Router v6
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), Bcrypt (`bcryptjs`), `mysql2/promise` (connection pooling)
- **Database:** MySQL
- **Tooling:** Nodemon, Postman Collection for verification

---

## 📂 Project Architecture

```text
University_mgt/
├── database/
│   └── schema.sql                # Complete MySQL Schema & Test Seed Data
├── backend/
│   ├── config/
│   │   └── db.js                 # mysql2/promise Connection Pool
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT Verification Middleware
│   │   └── roleMiddleware.js     # RBAC Enforcer (e.g. restrict to Admin)
│   ├── models/
│   │   ├── userModel.js          # User Table Queries
│   │   ├── applicationModel.js   # Joined Applications Queries
│   │   └── intakeModel.js        # Intake CRUD Queries
│   ├── controllers/
│   │   ├── authController.js     # Register & Login Handlers
│   │   ├── applicationController.js # Candidates & Admin Application Logic
│   │   └── intakeController.js   # Intake CRUD Handlers
│   ├── routes/
│   │   ├── authRoutes.js         # Public Auth endpoints
│   │   ├── applicationRoutes.js  # Protected application endpoints
│   │   └── intakeRoutes.js       # Protected intake CRUD endpoints
│   ├── .env                      # Environment Variables
│   ├── app.js                    # Express Application Configuration
│   └── server.js                 # Server Bootstrap
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js          # Axios Instance & JWT Request Interceptor
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global React Auth State Manager
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Premium Collapse Sidebar/Navbar Navigation
│   │   │   ├── ProtectedRoute.jsx # Frontend RBAC Shield
│   │   │   └── StatusBadge.jsx   # Dynamic Colored Badge Component
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Glassmorphic Login Form
│   │   │   ├── Register.jsx      # Glassmorphic Register with Role Toggle
│   │   │   ├── CandidateDashboard.jsx # Stats & Application Grid
│   │   │   ├── Apply.jsx         # Faculty dynamic form & motivation counter
│   │   │   ├── TrackApplication.jsx # Dynamic Milestone timeline
│   │   │   ├── AdminDashboard.jsx # Admin Overview & status update actions
│   │   │   └── ManageIntakes.jsx # Intake Management Grid & Inline Edit
│   │   ├── App.jsx               # Routes & Auth Context binding
│   │   ├── main.jsx              # React Bootstrapper
│   │   └── index.css             # Tailwind v4 import & Custom Glass CSS
│   ├── vite.config.js            # Vite configuration with @tailwindcss/vite
│   └── package.json
└── university_admission_api_collection.json # Integration testing Postman Collection
```

---

## ⚡ Setup & Installation

### Prerequisite
Ensure you have **Node.js** (v18+) and **MySQL Server** installed and running on your local machine.

---

### Step 1: Database Setup
1. Log in to your MySQL terminal or database interface (e.g. phpMyAdmin, Workbench).
2. Execute the database script located in `database/schema.sql`. This will:
   - Create the `university_admission_db` database.
   - Setup `users`, `applications`, and `intakes` tables with their respective foreign keys and engines.
   - Seed **test accounts** and records.
   
```bash
mysql -u root -p < database/schema.sql
```

---

### Step 2: Backend Setup & Run
1. Navigate to the `backend/` directory.
2. Edit the `.env` file to match your local MySQL credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=university_admission_db
   JWT_SECRET=university_admission_jwt_secret_key_2026_xyz
   JWT_EXPIRES_IN=1d
   ```
3. Start the backend in development mode (runs with nodemon):
   ```bash
   cd backend
   npm run dev
   ```
   *The Express server will start listening on port `5000` with the database connection pool verified.*

---

### Step 3: Frontend Setup & Run
1. Navigate to the `frontend/` directory.
2. Start the Vite React development server:
   ```bash
   cd frontend
   npm run dev
   ```
   *Open [http://localhost:5173](http://localhost:5173) in your browser to explore the high-fidelity UI.*

---

## 🧪 Testing Credentials

To make evaluation simple, the database has been seeded with two primary credentials:

### 🛡️ Administrator Account
- **Email:** `admin@university.edu`
- **Password:** `admin123`
- *Accesses the Admin Review Portal, updates statuses (Pending, Approved, Rejected), deletes records, and manages intakes (CRUD).*

### 🎓 Candidate Account
- **Email:** `candidate@gmail.com`
- **Password:** `candidate123`
- *Accesses the Candidate portal to submit new applications, track progress in a milestone timeline, and view active intake periods.*

> [!TIP]
> **Examiner Role-Toggle:**
> For testing convenience, the **Register** page contains a role toggle during registration. You can create new Candidates or Admins directly from the UI to test role isolation!

---

## 🛡️ API Endpoint Testing (Postman)

A complete Postman integration test suite has been prepared:
- **Location:** `university_admission_api_collection.json` (root directory)
- **Features:** 
  - Dynamic token capture: Logging in automatically captures the JWT token and saves it in a collection variable (`{{token}}`) to authenticate succeeding requests.
  - Complete REST suite: Covers Register, Login, Submit Application, Track Application, Admin Review, and Intake CRUD.

### Steps to import into Postman:
1. Open Postman.
2. Click **Import** in the upper left.
3. Drag and drop the `university_admission_api_collection.json` file.
4. Set up an environment or use collection variables. The base URL defaults to `http://localhost:5000/api`.
