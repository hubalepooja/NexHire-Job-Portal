
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const db = require("./config/db");

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://nex-hire-job-portal.vercel.app"
  ]
}));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ================= AUTHENTICATION MIDDLEWARE =================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token required."
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token."
      });
    }

    req.user = user;
    next();
  });
};

const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({
      success: false,
      message: "Access denied."
    });
  }
  next();
};

const requireAnyRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Access denied."
    });
  }
  next();
};

// ================= RESUME UPLOAD CONFIGURATION =================

const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "uploads", "resumes");
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName =
      `resume-${req.user.profile_id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF resumes are allowed."));
    }
  }
});

// ================= SOCKET.IO =================

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://nex-hire-job-portal.vercel.app"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// ================= HOME =================

app.get("/", (req, res) => {
  res.send("Job Portal API is running!");
});

// ================= DATABASE HEALTH =================

app.get("/api/health", async (req, res) => {
  try {
    const [result] = await db.query("SELECT DATABASE() AS database_name");

    res.json({
      success: true,
      message: "MySQL connected successfully!",
      database: result[0].database_name
    });
  } catch (error) {
    console.log("MYSQL ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ================= GET ALL JOBS =================

app.get("/api/jobs", async (req, res) => {
  try {
    const [jobs] = await db.query(`
      SELECT j.*, c.company_name, cat.category_name
      FROM jobs j
      LEFT JOIN companies c ON j.company_id = c.company_id
      LEFT JOIN categories cat ON j.category_id = cat.category_id
      WHERE j.is_active = 1
    `);

    res.json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    console.log("JOBS API ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ================= AUTHENTICATION =================

// REGISTER
app.post("/api/auth/register", async (req, res) => {
  let connection;

  try {
    const {
      username,
      first_name,
      last_name,
      email,
      phone,
      password,
      role,
      date_of_birth,
      gender,
      address
    } = req.body;

    const accountRole = String(role || "").toLowerCase();

    if (!username || !first_name || !last_name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters."
      });
    }

    if (!["seeker", "recruiter"].includes(accountRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration role."
      });
    }

    if (accountRole === "seeker" && (!date_of_birth || !gender || !address)) {
      return res.status(400).json({
        success: false,
        message: "Please complete all job seeker details."
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [existing] = await connection.query(
      "SELECT user_id FROM users WHERE email = ? OR username = ?",
      [email.trim(), username.trim()]
    );

    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "Username or email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await connection.query(
      `INSERT INTO users
       (username, email, password, phone, role, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'Active', NOW())`,
      [
        username.trim(),
        email.trim().toLowerCase(),
        hashedPassword,
        phone.trim(),
        accountRole === "seeker" ? "Job Seeker" : "Recruiter"
      ]
    );

    const userId = userResult.insertId;
    let profileId;

    if (accountRole === "seeker") {
      const [profileResult] = await connection.query(
        `INSERT INTO job_seekers
         (user_id, first_name, last_name, date_of_birth, gender, address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userId,
          first_name.trim(),
          last_name.trim(),
          date_of_birth,
          gender,
          address.trim()
        ]
      );

      profileId = profileResult.insertId;
    } else {
      const [profileResult] = await connection.query(
        `INSERT INTO recruiters
         (user_id, first_name, last_name, phone, email, created_at)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [
          userId,
          first_name.trim(),
          last_name.trim(),
          phone.trim(),
          email.trim().toLowerCase()
        ]
      );

      profileId = profileResult.insertId;
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Registration successful! Please log in.",
      user: {
        user_id: userId,
        profile_id: profileId,
        role: accountRole
      }
    });
  } catch (error) {
    if (connection) await connection.rollback();

    console.error("REGISTRATION ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Registration failed. " + error.message
    });
  } finally {
    if (connection) connection.release();
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Email, password and role are required."
      });
    }

    const [users] = await db.query(
      `SELECT user_id, username, email, password, role, status
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const user = users[0];

    if (user.status && user.status.toLowerCase() !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact the administrator."
      });
    }

    const storedRole = String(user.role || "").toLowerCase();
    const requestedRole = String(role).toLowerCase();

    if (storedRole !== requestedRole) {
      return res.status(403).json({
        success: false,
        message: "The selected role does not match this account."
      });
    }

    let passwordMatches = false;

    try {
      passwordMatches = await bcrypt.compare(password, user.password);
    } catch {
      passwordMatches = false;
    }

    // Support existing accounts with old plain-text passwords.
    if (!passwordMatches && password === user.password) {
      passwordMatches = true;

      const upgradedHash = await bcrypt.hash(password, 10);

      await db.query(
        "UPDATE users SET password = ? WHERE user_id = ?",
        [upgradedHash, user.user_id]
      );
    }

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    let profileId = null;

    if (storedRole === "seeker") {
      const [profiles] = await db.query(
        "SELECT seeker_id FROM job_seekers WHERE user_id = ? LIMIT 1",
        [user.user_id]
      );

      profileId = profiles[0]?.seeker_id;
    } else if (storedRole === "recruiter") {
      const [profiles] = await db.query(
        "SELECT recruiter_id FROM recruiters WHERE user_id = ? LIMIT 1",
        [user.user_id]
      );

      profileId = profiles[0]?.recruiter_id;
    }

    if (storedRole !== "admin" && !profileId) {
      return res.status(403).json({
        success: false,
        message: "Your account profile is missing. Contact the administrator."
      });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        role: storedRole,
        profile_id: profileId
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role: storedRole,
        profile_id: profileId
      }
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ================= SEEKER ROUTES =================

// SEEKER DASHBOARD STATS
app.get(
  "/api/dashboard/stats/:seekerId",
  authenticateToken,
  requireRole("seeker"),
  async (req, res) => {
    try {
      const seekerId = req.user.profile_id;

      const [[applications]] = await db.query(
        "SELECT COUNT(*) AS total FROM applications WHERE seeker_id = ?",
        [seekerId]
      );

      const [[saved]] = await db.query(
        "SELECT COUNT(*) AS total FROM saved_jobs WHERE seeker_id = ?",
        [seekerId]
      );

      const [[interviews]] = await db.query(
        `SELECT COUNT(*) AS total
         FROM interviews i
         JOIN applications a ON i.application_id = a.application_id
         WHERE a.seeker_id = ?`,
        [seekerId]
      );

      res.json({
        success: true,
        data: {
          totalApplications: applications.total,
          savedJobs: saved.total,
          totalInterviews: interviews.total
        }
      });
    } catch (error) {
      console.error("DASHBOARD STATS ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// APPLY FOR JOB
app.post(
  "/api/applications",
  authenticateToken,
  requireRole("seeker"),
  async (req, res) => {
    try {
      const { job_id } = req.body;
      const seeker_id = req.user.profile_id;

      if (!job_id) {
        return res.status(400).json({
          success: false,
          message: "Job ID is required."
        });
      }

      const [existing] = await db.query(
        "SELECT application_id FROM applications WHERE job_id = ? AND seeker_id = ?",
        [job_id, seeker_id]
      );

      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          message: "You have already applied for this job."
        });
      }

      const [resumes] = await db.query(
        `SELECT resume_id FROM resumes
         WHERE seeker_id = ?
         ORDER BY is_default DESC, uploaded_at DESC
         LIMIT 1`,
        [seeker_id]
      );

      if (resumes.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload a resume before applying."
        });
      }

      await db.query(
        `INSERT INTO applications (job_id, seeker_id, resume_id)
         VALUES (?, ?, ?)`,
        [job_id, seeker_id, resumes[0].resume_id]
      );

      res.status(201).json({
        success: true,
        message: "Application submitted successfully!"
      });
    } catch (error) {
      console.error("APPLICATION ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// GET SEEKER APPLICATIONS
app.get(
  "/api/applications/:seekerId",
  authenticateToken,
  requireRole("seeker"),
  async (req, res) => {
    try {
      const seekerId = req.user.profile_id;

      const [applications] = await db.query(
        `SELECT
          a.application_id,
          DATE_FORMAT(a.applied_at, '%Y-%m-%d %H:%i:%s') AS applied_at,
          a.application_status,
          j.job_title,
          c.company_name
         FROM applications a
         JOIN jobs j ON a.job_id = j.job_id
         LEFT JOIN companies c ON j.company_id = c.company_id
         WHERE a.seeker_id = ?
         ORDER BY a.application_id DESC`,
        [seekerId]
      );

      res.json({
        success: true,
        data: applications
      });
    } catch (error) {
      console.log("MY APPLICATIONS ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// UPLOAD SEEKER RESUME
app.post(
  "/api/resumes/upload",
  authenticateToken,
  requireRole("seeker"),
  uploadResume.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a PDF resume."
        });
      }

      const seekerId = req.user.profile_id;
      const filePath = `/uploads/resumes/${req.file.filename}`;
      const resumeTitle = path.parse(req.file.originalname).name;

      await db.query(
        "UPDATE resumes SET is_default = 0 WHERE seeker_id = ?",
        [seekerId]
      );

      const [result] = await db.query(
        `INSERT INTO resumes
         (seeker_id, resume_title, file_path, is_default, uploaded_at)
         VALUES (?, ?, ?, 1, NOW())`,
        [seekerId, resumeTitle, filePath]
      );

      res.json({
        success: true,
        message: "Resume uploaded successfully!",
        resume_id: result.insertId,
        file_path: filePath
      });
    } catch (error) {
      console.log("RESUME UPLOAD ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// CHECK MY RESUME
app.get(
  "/api/resumes/my-resume",
  authenticateToken,
  requireRole("seeker"),
  async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT * FROM resumes
         WHERE seeker_id = ? AND is_default = 1
         ORDER BY uploaded_at DESC
         LIMIT 1`,
        [req.user.profile_id]
      );

      res.json({
        success: true,
        data: rows[0] || null
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// ================= RECRUITER ROUTES =================

// POST JOB
app.post(
  "/api/recruiter/jobs",
  authenticateToken,
  requireAnyRole("recruiter", "admin"),
  async (req, res) => {
    try {
      const {
        job_title,
        company_id,
        category_id,
        job_description,
        location,
        job_type,
        salary_min,
        salary_max,
        salary,
        experience_required
      } = req.body;

      if (!job_title || !job_description || !location) {
        return res.status(400).json({
          success: false,
          message: "Please fill in all required fields."
        });
      }

      const jobSalary = salary_max || salary_min || salary || null;
      const recruiterId =
        req.user.role === "recruiter" ? req.user.profile_id : 1;

      await db.query(
        `INSERT INTO jobs
        (company_id, recruiter_id, category_id, job_title,
         job_description, location, salary, job_type)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          company_id || 1,
          recruiterId,
          category_id || 1,
          job_title,
          job_description,
          location,
          jobSalary,
          job_type
        ]
      );

      res.status(201).json({
        success: true,
        message: "Job posted successfully!"
      });
    } catch (error) {
      console.error("POST JOB ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// GET RECRUITER APPLICATIONS
app.get(
  "/api/recruiter/applications",
  authenticateToken,
  requireRole("recruiter"),
  async (req, res) => {
    try {
      const [applications] = await db.query(`
        SELECT
          a.application_id,
          a.seeker_id,
          a.application_status,
          j.job_title,
          c.company_name
        FROM applications a
        JOIN jobs j ON a.job_id = j.job_id
        LEFT JOIN companies c ON j.company_id = c.company_id
        ORDER BY a.application_id DESC
      `);

      res.json({
        success: true,
        data: applications
      });
    } catch (error) {
      console.error("FETCH APPLICATIONS ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// UPDATE APPLICATION STATUS
app.put(
  "/api/applications/:id/status",
  authenticateToken,
  requireRole("recruiter"),
  async (req, res) => {
    try {
      const { application_status } = req.body;

      await db.query(
        "UPDATE applications SET application_status = ?, updated_at = NOW() WHERE application_id = ?",
        [application_status, req.params.id]
      );

      res.json({
        success: true,
        message: "Application status updated successfully!"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// EDIT JOB
app.put(
  "/api/recruiter/jobs/:id",
  authenticateToken,
  requireAnyRole("recruiter", "admin"),
  async (req, res) => {
    try {
      const {
        job_title,
        job_description,
        location,
        salary,
        job_type
      } = req.body;

      if (!job_title || !job_description || !location) {
        return res.status(400).json({
          success: false,
          message: "Please fill in all required fields."
        });
      }

      const [result] = await db.query(
        `UPDATE jobs
         SET job_title = ?,
             job_description = ?,
             location = ?,
             salary = ?,
             job_type = ?
         WHERE job_id = ? AND is_active = 1`,
        [
          job_title,
          job_description,
          location,
          salary || null,
          job_type,
          req.params.id
        ]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Job not found."
        });
      }

      res.json({
        success: true,
        message: "Job updated successfully!"
      });
    } catch (error) {
      console.error("EDIT JOB ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// DELETE JOB (SOFT DELETE)
app.delete(
  "/api/recruiter/jobs/:id",
  authenticateToken,
  requireAnyRole("recruiter", "admin"),
  async (req, res) => {
    try {
      const [result] = await db.query(
        "UPDATE jobs SET is_active = 0 WHERE job_id = ? AND is_active = 1",
        [req.params.id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Job not found or already deleted."
        });
      }

      res.json({
        success: true,
        message: "Job deactivated successfully!"
      });
    } catch (error) {
      console.error("DELETE JOB ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// GET ALL INTERVIEWS
app.get(
  "/api/recruiter/interviews",
  authenticateToken,
  requireRole("recruiter"),
  async (req, res) => {
    try {
      const [interviews] = await db.query(
        `SELECT
          i.interview_id,
          i.application_id,
          i.interview_date,
          i.interview_type,
          i.interview_mode,
          i.meeting_link,
          i.interview_status,
          i.feedback,
          j.job_title
         FROM interviews i
         LEFT JOIN applications a ON i.application_id = a.application_id
         LEFT JOIN jobs j ON a.job_id = j.job_id
         WHERE i.recruiter_id = ?
         ORDER BY i.interview_date DESC`,
        [req.user.profile_id]
      );

      res.json({
        success: true,
        interviews
      });
    } catch (error) {
      console.error("FETCH INTERVIEWS ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// SCHEDULE NEW INTERVIEW
app.post(
  "/api/recruiter/interviews",
  authenticateToken,
  requireRole("recruiter"),
  async (req, res) => {
    try {
      const {
        application_id,
        interview_date,
        interview_type,
        interview_mode,
        meeting_link
      } = req.body;

      if (!application_id || !interview_date || !interview_type || !interview_mode) {
        return res.status(400).json({
          success: false,
          message: "Please fill in all required fields."
        });
      }

      const [result] = await db.query(
        `INSERT INTO interviews
        (application_id, recruiter_id, interview_date, interview_type,
         interview_mode, meeting_link, interview_status)
        VALUES (?, ?, ?, ?, ?, ?, 'Scheduled')`,
        [
          application_id,
          req.user.profile_id,
          interview_date,
          interview_type,
          interview_mode,
          meeting_link || null
        ]
      );

      res.status(201).json({
        success: true,
        message: "Interview scheduled successfully!",
        interview_id: result.insertId
      });
    } catch (error) {
      console.error("SCHEDULE INTERVIEW ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// UPDATE INTERVIEW STATUS AND FEEDBACK
app.put(
  "/api/recruiter/interviews/:id",
  authenticateToken,
  requireRole("recruiter"),
  async (req, res) => {
    try {
      const { interview_status, feedback } = req.body;

      const [result] = await db.query(
        `UPDATE interviews
         SET interview_status = ?, feedback = ?
         WHERE interview_id = ? AND recruiter_id = ?`,
        [
          interview_status,
          feedback || null,
          req.params.id,
          req.user.profile_id
        ]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Interview not found."
        });
      }

      res.json({
        success: true,
        message: "Interview updated successfully!"
      });
    } catch (error) {
      console.error("UPDATE INTERVIEW ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// ================= ADMIN ROUTES =================

// ADMIN DASHBOARD STATS
app.get(
  "/api/admin/stats",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const [users] = await db.query(
        "SELECT COUNT(*) AS total FROM users"
      );

      const [jobs] = await db.query(
        "SELECT COUNT(*) AS total FROM jobs"
      );

      const [companies] = await db.query(
        "SELECT COUNT(*) AS total FROM companies"
      );

      const [categories] = await db.query(
        "SELECT COUNT(*) AS total FROM categories"
      );

      res.json({
        success: true,
        stats: {
          totalUsers: users[0].total,
          totalJobs: jobs[0].total,
          totalCompanies: companies[0].total,
          totalCategories: categories[0].total
        }
      });
    } catch (error) {
      console.error("ADMIN STATS ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// GET ACTIVE USERS FOR ADMIN
app.get(
  "/api/admin/users",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const [users] = await db.query(
        `SELECT user_id, username, email, role, status
         FROM users
         WHERE status IS NULL OR status != 'Inactive'
         ORDER BY user_id DESC`
      );

      res.json({
        success: true,
        users
      });
    } catch (error) {
      console.error("FETCH USERS ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// DEACTIVATE USER
app.delete(
  "/api/admin/users/:id",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const userId = req.params.id;

      const [users] = await db.query(
        "SELECT role FROM users WHERE user_id = ?",
        [userId]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found."
        });
      }

      if (String(users[0].role).toLowerCase() === "admin") {
        return res.status(403).json({
          success: false,
          message: "Admin accounts cannot be deactivated."
        });
      }

      await db.query(
        "UPDATE users SET status = 'Inactive' WHERE user_id = ?",
        [userId]
      );

      res.json({
        success: true,
        message: "User deactivated successfully!"
      });
    } catch (error) {
      console.error("DEACTIVATE USER ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// GET ALL COMPANIES
app.get(
  "/api/admin/companies",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const [companies] = await db.query(
        "SELECT * FROM companies ORDER BY company_id DESC"
      );

      res.json({
        success: true,
        companies
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// ADD COMPANY
app.post(
  "/api/admin/companies",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const {
        company_name,
        email,
        phone,
        website,
        industry,
        company_size,
        address,
        company_description
      } = req.body;

      if (!company_name) {
        return res.status(400).json({
          success: false,
          message: "Company name is required."
        });
      }

      const [result] = await db.query(
        `INSERT INTO companies
        (company_name, email, phone, website, industry,
         company_size, address, company_description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          company_name,
          email || null,
          phone || null,
          website || null,
          industry || null,
          company_size || null,
          address || null,
          company_description || null
        ]
      );

      res.status(201).json({
        success: true,
        message: "Company added successfully!",
        company_id: result.insertId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// EDIT COMPANY
app.put(
  "/api/admin/companies/:id",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const {
        company_name,
        email,
        phone,
        website,
        industry,
        company_size,
        address,
        company_description
      } = req.body;

      if (!company_name) {
        return res.status(400).json({
          success: false,
          message: "Company name is required."
        });
      }

      const [result] = await db.query(
        `UPDATE companies SET
         company_name = ?, email = ?, phone = ?, website = ?,
         industry = ?, company_size = ?, address = ?,
         company_description = ?
         WHERE company_id = ?`,
        [
          company_name,
          email || null,
          phone || null,
          website || null,
          industry || null,
          company_size || null,
          address || null,
          company_description || null,
          req.params.id
        ]
      );

      if (result.affectedRows === 0) {
        const [existing] = await db.query(
          "SELECT company_id FROM companies WHERE company_id = ?",
          [req.params.id]
        );

        if (existing.length === 0) {
          return res.status(404).json({
            success: false,
            message: "Company not found."
          });
        }
      }

      res.json({
        success: true,
        message: "Company updated successfully!"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// DELETE COMPANY
app.delete(
  "/api/admin/companies/:id",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const [jobs] = await db.query(
        "SELECT job_id FROM jobs WHERE company_id = ? LIMIT 1",
        [req.params.id]
      );

      if (jobs.length > 0) {
        return res.status(409).json({
          success: false,
          message: "This company has jobs linked to it. It cannot be deleted."
        });
      }

      const [result] = await db.query(
        "DELETE FROM companies WHERE company_id = ?",
        [req.params.id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Company not found."
        });
      }

      res.json({
        success: true,
        message: "Company deleted successfully!"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// GET ALL CATEGORIES
app.get(
  "/api/admin/categories",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const [categories] = await db.query(
        "SELECT * FROM categories ORDER BY category_id DESC"
      );

      res.json({
        success: true,
        categories
      });
    } catch (error) {
      console.error("GET CATEGORIES ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// ADD CATEGORY
app.post(
  "/api/admin/categories",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { category_name, description, status } = req.body;

      if (!category_name || !category_name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name is required."
        });
      }

      const [existing] = await db.query(
        "SELECT category_id FROM categories WHERE LOWER(category_name) = LOWER(?)",
        [category_name.trim()]
      );

      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          message: "This category already exists."
        });
      }

      const [result] = await db.query(
        `INSERT INTO categories
         (category_name, description, status)
         VALUES (?, ?, ?)`,
        [
          category_name.trim(),
          description || null,
          status || "Active"
        ]
      );

      res.status(201).json({
        success: true,
        message: "Category added successfully!",
        category_id: result.insertId
      });
    } catch (error) {
      console.error("ADD CATEGORY ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// UPDATE CATEGORY
app.put(
  "/api/admin/categories/:id",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { category_name, description, status } = req.body;
      const id = req.params.id;

      if (!category_name || !category_name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name is required."
        });
      }

      const [result] = await db.query(
        `UPDATE categories
         SET category_name = ?, description = ?, status = ?,
             updated_at = NOW()
         WHERE category_id = ?`,
        [
          category_name.trim(),
          description || null,
          status || "Active",
          id
        ]
      );

      if (result.affectedRows === 0) {
        const [rows] = await db.query(
          "SELECT category_id FROM categories WHERE category_id = ?",
          [id]
        );

        if (rows.length === 0) {
          return res.status(404).json({
            success: false,
            message: "Category not found."
          });
        }
      }

      res.json({
        success: true,
        message: "Category updated successfully!"
      });
    } catch (error) {
      console.error("UPDATE CATEGORY ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// DEACTIVATE CATEGORY
app.delete(
  "/api/admin/categories/:id",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const [result] = await db.query(
        `UPDATE categories
         SET status = 'Inactive', updated_at = NOW()
         WHERE category_id = ?`,
        [req.params.id]
      );

      if (result.affectedRows === 0) {
        const [rows] = await db.query(
          "SELECT category_id FROM categories WHERE category_id = ?",
          [req.params.id]
        );

        if (rows.length === 0) {
          return res.status(404).json({
            success: false,
            message: "Category not found."
          });
        }
      }

      res.json({
        success: true,
        message: "Category deactivated successfully!"
      });
    } catch (error) {
      console.error("DEACTIVATE CATEGORY ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// ================= SOCKET CONNECTION =================

io.on("connection", (socket) => {
  console.log("Frontend connected:", socket.id);
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
  });
}

module.exports = app;

