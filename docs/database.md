# NexHire Database Documentation

## Database Details

- **Database name:** `job_portal_management`
- **Database system:** MySQL

## Main Database Tables

| Table | Purpose |
|---|---|
| `users` | Stores user login details, roles and account status |
| `job_seekers` | Stores job seeker profile information |
| `recruiters` | Stores recruiter profile information |
| `jobs` | Stores job listings posted on the portal |
| `companies` | Stores company information |
| `categories` | Stores job categories |
| `applications` | Stores job applications submitted by seekers |
| `resumes` | Stores resume records and file paths |
| `interviews` | Stores interview schedules and details |
| `saved_jobs` | Stores jobs saved by job seekers |

## Database Relationships

- A user account can be associated with a job seeker or recruiter profile.
- Recruiters can post job listings.
- Companies and categories are associated with job listings.
- Job seekers can submit applications for jobs.
- Applications connect job seekers with job listings.
- Resume records are associated with job seekers.
- Interviews are scheduled for applications.
- Job seekers can save job listings.

## Database Connectivity

The backend uses the `mysql2` package to connect the Express.js application to MySQL.

Database connection settings are stored in the backend `.env` file and should not be shared publicly.

## Important Note

The database name and table descriptions document the current NexHire project structure. The exact column definitions and foreign-key constraints can be added in a detailed schema reference.