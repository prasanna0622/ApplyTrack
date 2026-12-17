# ApplyTrack – Job Application Management System

ApplyTrack is a MERN stack web application that helps users organize and track their job applications in one place. Users can create an account, manage applications, update application statuses, record interview details, and monitor their job search progress.

## Features

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Add new job applications.
- Edit and delete existing applications.
- Track application statuses:
  - Applied
  - Interview
  - Selected
  - Rejected
- Record company name, job role, location and application date.
- Store interview dates and personal notes.
- Search applications.
- Filter applications by status.
- Dashboard statistics.
- User-specific application data.
- Backend input validation and error handling.

## Technologies Used

| Part | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Frontend tooling | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password security | bcryptjs |
| API security | CORS, express-rate-limit |
| Development tools | VS Code, Git, GitHub |
| AI development assistant | ChatGPT, Code0 |

## Project Architecture

ApplyTrack follows a client-server architecture.

### Frontend
The React frontend provides the user interface for registration, login, dashboard access, and job application management.

### Backend
The Node.js and Express.js backend provides REST APIs for authentication and application management. Authentication middleware protects application routes.

### Database
MongoDB stores user information and job application records. Mongoose manages database models and operations.

### Application Flow

1. A user registers or logs in.
2. The frontend sends requests to the backend API.
3. The backend verifies authentication.
4. Application information is stored or retrieved from MongoDB.
5. The frontend displays the user's application records.

## Folder Structure

```text
ApplyTrack/
│
├── client/
│   ├── src/
│   │   ├── Auth.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── index.css
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/prasanna0622/ApplyTrack.git
cd ApplyTrack
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure these variables:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a strong private JWT secret. Never upload your actual `.env` file to GitHub.

### 4. Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open:

`http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |

### Job Applications

All application endpoints require a valid JWT bearer token.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/applications` | Retrieve user's applications |
| POST | `/api/applications` | Add an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

## Security and Validation

- Passwords are hashed using bcryptjs.
- JWT tokens are used to authenticate users.
- Application routes are protected by authentication middleware.
- Users can only access their own application records.
- Login and registration endpoints use rate limiting.
- Backend environment variables are validated at startup.
- CORS is restricted to the configured frontend origin.
- Request body size is limited.
- Application fields and status values are validated.
- Invalid application IDs are rejected.
- Errors are handled with appropriate HTTP responses.

## Testing

The following application functions have been manually checked during development:

| Test | Result |
|---|---|
| User registration | Passed |
| User login | Passed |
| Add application | Passed |
| Edit application | Passed |
| Delete application | Passed |
| Search applications | Passed |
| Filter by status | Passed |
| Interview date and notes persistence | Passed |
| User-specific data isolation | Passed |

## Code0 and AI-Assisted Development

Code0 was used as a development assistance tool to review the project.

### Code0 Activity 1 – Backend Code Review

- Reviewed application routes, authentication middleware and the application model.
- Identified possible validation, security and CRUD improvements.
- Used the review recommendations to guide further development.

### Code0 Activity 2 – Backend Security Review

- Reviewed JWT authentication and backend security configuration.
- Received recommendations for environment variable validation, CORS configuration, rate limiting and error handling.
- Used the recommendations to guide subsequent security improvements.

### Independent Development and Verification

After the Code0 review activities, additional implementation was completed manually with ChatGPT assistance. Changes were reviewed, saved and committed to GitHub. Existing application functions were tested during development.

## Limitations and Future Enhancements

- Add pagination for large application lists.
- Add email notifications for interview reminders.
- Provide charts and advanced job search analytics.
- Add resume attachment support.
- Deploy the application for public access.
- Improve automated test coverage.

## Repository

GitHub: https://github.com/prasanna0622/ApplyTrack

## Author

**Prasanna**

B.Tech Student

Project: ApplyTrack – Job Application Management System
