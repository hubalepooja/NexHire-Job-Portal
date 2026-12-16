# NexHire – Job Portal Management System

## Project Overview
NexHire is a web-based Job Portal Management System that connects job seekers with recruiters and provides administrators with tools to manage the platform.

## Main Modules

### Admin
- Dashboard with platform statistics
- Manage users
- Manage companies
- Manage job categories
- Manage job listings

### Recruiter
- Recruiter dashboard
- Post and manage jobs
- View and manage applications
- Update application statuses
- Schedule and manage interviews

### Job Seeker
- Register and log in
- Browse available jobs
- Apply for jobs
- Track applications
- Upload and manage resumes

## Technology Stack

**Frontend:** React, Vite, CSS, Axios, React Router

**Backend:** Node.js, Express.js

**Database:** MySQL

**Authentication:** JSON Web Tokens (JWT), bcryptjs

**Other tools:** Multer, Socket.IO

## Requirements
- Node.js and npm
- MySQL Server
- MySQL Workbench
- Visual Studio Code

## Project Folder Structure

```text
NexHire/
├── frontend/
└── backend/
```

## Running the Project

### Backend
1. Open the backend folder in VS Code.
2. Open the terminal.
3. Install dependencies using `npm install`.
4. Configure the `.env` file with your MySQL database details.
5. Start the backend using `npm run dev`.

### Frontend
1. Open the frontend folder in VS Code.
2. Open the terminal.
3. Install dependencies using `npm install`.
4. Start the frontend using `npm run dev`.
5. Open the local URL displayed in the terminal.

## Database
Database name: `job_portal_management`

The backend connects to MySQL using the database configuration and environment variables.

## Security
- Password hashing using bcryptjs
- JWT-based authentication
- Role-based access control
- Protected backend routes
- Environment variables for sensitive configuration

## Project Status
Core website modules and functional testing have been completed. Documentation, GitHub setup, deployment, and final live testing are pending.