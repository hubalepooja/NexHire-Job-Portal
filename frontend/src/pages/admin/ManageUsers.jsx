
import { useEffect, useState } from "react";
import {
  Users, UserRound, Briefcase, ShieldCheck, Search,
  Filter, Trash2, RefreshCw
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/admin/users");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm("Deactivate this user?")) return;

    setDeletingId(id);
    setMessage("");

    try {
      await api.delete("/admin/users/" + id);
      setUsers(prev => prev.filter(user => user.user_id !== id));
      setMessage("User deactivated successfully!");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Could not deactivate user."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.username?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());

    return matchesSearch && (role === "All" || user.role === role);
  });

  return (
    <DashboardLayout role="Admin">
      <div className="nex-page-heading">
        <div>
          <span className="nex-role">USER DIRECTORY</span>
          <h1>Manage Users</h1>
          <p>View and manage all registered NexHire accounts.</p>
        </div>

        <button
          type="button"
          className="nex-action-btn"
          onClick={loadUsers}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "nex-spinning" : ""}
          />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="nex-stats-grid">
        <div className="nex-stat-card">
          <Users size={25} />
          <span>Total Users</span>
          <h2>{loading ? "..." : users.length}</h2>
        </div>

        <div className="nex-stat-card">
          <UserRound size={25} />
          <span>Job Seekers</span>
          <h2>
            {loading ? "..." : users.filter(u => u.role === "Job Seeker").length}
          </h2>
        </div>

        <div className="nex-stat-card">
          <Briefcase size={25} />
          <span>Recruiters</span>
          <h2>
            {loading ? "..." : users.filter(u => u.role === "Recruiter").length}
          </h2>
        </div>

        <div className="nex-stat-card">
          <ShieldCheck size={25} />
          <span>Administrators</span>
          <h2>
            {loading ? "..." : users.filter(u => u.role === "Admin").length}
          </h2>
        </div>
      </div>

      {message && <p className="nex-message">{message}</p>}

      <div className="nex-panel">
        <div className="nex-panel-heading">
          <div>
            <h2>All Platform Users</h2>
            <p>{filteredUsers.length} users found</p>
          </div>
        </div>

        <div className="nex-toolbar">
          <div className="nex-search">
            <Search size={18} />
            <input
              placeholder="Search username or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="nex-filter">
            <Filter size={17} />
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="Job Seeker">Job Seeker</option>
              <option value="Recruiter">Recruiter</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", padding: 30 }}>
            Loading users...
          </p>
        ) : error ? (
          <div className="nex-applications-empty">
            <p>{error}</p>
            <button
              type="button"
              className="nex-action-btn"
              onClick={loadUsers}
            >
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        ) : (
          <div className="nex-table-wrap">
            <table className="nex-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.user_id}>
                    <td>
                      <strong>
                        <span className="nex-user-avatar">
                          {user.username?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                        {user.username}
                      </strong>
                    </td>

                    <td>#{user.user_id}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="nex-role-tag">{user.role}</span>
                    </td>

                    <td>
                      <span className="nex-status">
                        {user.status || "Active"}
                      </span>
                    </td>

                    <td>
                      {user.role !== "Admin" ? (
                        <button
                          type="button"
                          className="nex-delete-btn"
                          onClick={() => deleteUser(user.user_id)}
                          disabled={deletingId !== null}
                        >
                          <Trash2 size={15} />
                          {deletingId === user.user_id
                            ? "Deactivating..."
                            : "Deactivate"}
                        </button>
                      ) : (
                        <span>Protected</span>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="6">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
