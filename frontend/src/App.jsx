
import LandingPage from './pages/LandingPage';
import MyResume from "./pages/seeker/MyResume";
import AdminManageJobs from "./pages/admin/ManageJobs";
import ManageCategories from "./pages/admin/ManageCategories";
import ManageCompanies from "./pages/admin/ManageCompanies";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageInterviews from "./pages/recruiter/ManageInterviews";
import ManageJobs from "./pages/recruiter/ManageJobs";
import PostJob from "./pages/recruiter/PostJob";
import ManageApplications from "./pages/recruiter/ManageApplications";
import MyApplications from './pages/seeker/MyApplications';
import AdminDashboard from './pages/admin/Dashboard';
import RecruiterDashboard from './pages/recruiter/Dashboard';
import Dashboard from './pages/seeker/Dashboard';
import FindJobs from './pages/seeker/FindJobs';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/seeker/resume" element={<MyResume />} />
        <Route path="/admin/jobs" element={<AdminManageJobs />} />
        <Route path="/admin/categories" element={<ManageCategories />} />
        <Route path="/admin/companies" element={<ManageCompanies />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/recruiter/interviews" element={<ManageInterviews />} />
        <Route path="/recruiter/jobs" element={<ManageJobs />} />
        <Route path="/recruiter/post-job" element={<PostJob />} />
        <Route
  path="/recruiter/applications"
  element={<ManageApplications />}
/>
        <Route path="/seeker/applications" element={<MyApplications />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />

        <Route path="/seeker/dashboard" element={<Dashboard />} />

        <Route path="/seeker/jobs" element={<FindJobs />} />

        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
