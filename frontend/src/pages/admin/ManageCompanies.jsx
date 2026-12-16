
import { useEffect, useState } from "react";
import {
  Plus, Search, Pencil, X, Building2, RefreshCw, Trash2
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

export default function ManageCompanies() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    company_name: "",
    email: "",
    phone: "",
    website: "",
    industry: "",
    company_size: "",
    address: "",
    company_description: ""
  };

  const [form, setForm] = useState(emptyForm);

  const loadCompanies = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/admin/companies");
      setCompanies(res.data.companies || []);
    } catch (err) {
      console.error("Companies loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load companies. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/admin/companies/${editingId}`, form);
        setMessage("Company updated successfully!");
      } else {
        await api.post("/admin/companies", form);
        setMessage("Company added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await loadCompanies();
    } catch (err) {
      setMessage(err.response?.data?.message || "Operation failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (company) => {
    setForm({
      company_name: company.company_name || "",
      email: company.email || "",
      phone: company.phone || "",
      website: company.website || "",
      industry: company.industry || "",
      company_size: company.company_size || "",
      address: company.address || "",
      company_description: company.company_description || ""
    });

    setEditingId(company.company_id);
    setShowForm(true);
    setMessage("");
  };

  const handleDelete = async (company) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${company.company_name}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/companies/${company.company_id}`);
      setMessage("Company deleted successfully!");
      await loadCompanies();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to delete company."
      );
    }
  };

  const filteredCompanies = companies.filter(company =>
    `${company.company_name || ""} ${company.industry || ""} ${company.email || ""}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="Admin">
      <div className="nex-page-heading">
        <div>
          <span className="nex-role">COMPANY DIRECTORY</span>
          <h1>Manage Companies</h1>
          <p>Add, view and update registered companies.</p>
        </div>

        <button
          className="nex-primary-btn"
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(true);
            setMessage("");
          }}
        >
          <Plus size={17} /> Add Company
        </button>
      </div>

      <div className="nex-stats-grid">
        <div className="nex-stat-card">
          <Building2 size={25} />
          <span>Total Companies</span>
          <h2>{companies.length}</h2>
        </div>

        <div className="nex-stat-card">
          <Search size={25} />
          <span>Matching Results</span>
          <h2>{filteredCompanies.length}</h2>
        </div>
      </div>

      {message && <p className="nex-message">{message}</p>}

      <div className="nex-panel">
        <div className="nex-panel-heading nex-company-heading">
          <div>
            <h2>Registered Companies</h2>
            <p>Manage company information.</p>
          </div>

          <button
            type="button"
            className="nex-action-btn"
            onClick={loadCompanies}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "nex-spinning" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="nex-toolbar">
          <div className="nex-search">
            <Search size={18} />
            <input
              placeholder="Search company, industry or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {showForm && (
          <form className="nex-company-form" onSubmit={handleSubmit}>
            <div className="nex-panel-heading">
              <h2>{editingId ? "Edit Company" : "Add New Company"}</h2>

              <button
                type="button"
                className="nex-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <div className="nex-form-grid">
              {[
                ["company_name", "Company Name"],
                ["email", "Email"],
                ["phone", "Phone"],
                ["website", "Website"],
                ["industry", "Industry"],
                ["company_size", "Company Size"],
                ["address", "Address"]
              ].map(([name, label]) => (
                <label key={name}>
                  {label}
                  <input
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    required={name === "company_name"}
                  />
                </label>
              ))}
            </div>

            <label className="nex-description-field">
              Company Description
              <textarea
                name="company_description"
                value={form.company_description}
                onChange={handleChange}
                rows="3"
              />
            </label>

            <button
              type="submit"
              className="nex-primary-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Add Company"}
            </button>
          </form>
        )}

        {loading ? (
          <p>Loading companies...</p>
        ) : error ? (
          <div className="nex-applications-empty">
            <p>{error}</p>
            <button
              type="button"
              className="nex-action-btn"
              onClick={loadCompanies}
            >
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        ) : (
          <div className="nex-table-wrap">
            <table className="nex-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company</th>
                  <th>Industry</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCompanies.map(company => (
                  <tr key={company.company_id}>
                    <td>#{company.company_id}</td>
                    <td><strong>{company.company_name}</strong></td>
                    <td>{company.industry || "—"}</td>
                    <td>{company.email || "—"}</td>
                    <td>{company.phone || "—"}</td>

                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="nex-action-btn"
                          onClick={() => handleEdit(company)}
                        >
                          <Pencil size={15} /> Edit
                        </button>

                        <button
                          type="button"
                          className="nex-action-btn"
                          style={{ color: "#dc2626" }}
                          onClick={() => handleDelete(company)}
                        >
                          <Trash2 size={15} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCompanies.length === 0 && (
                  <tr>
                    <td colSpan="6">No companies found.</td>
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
