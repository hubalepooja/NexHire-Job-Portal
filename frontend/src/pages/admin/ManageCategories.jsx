
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, X, Tags, RefreshCw } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    category_name: "",
    description: "",
    status: "Active"
  };

  const [form, setForm] = useState(emptyForm);

  const loadCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/admin/categories");
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error("Categories loading error:", err);
      setError(
        err.response?.data?.message ||
        "Could not load categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (category) => {
    setEditingId(category.category_id);
    setForm({
      category_name: category.category_name || "",
      description: category.description || "",
      status: category.status || "Active"
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, form);
        alert("Category updated successfully!");
      } else {
        await api.post("/admin/categories", form);
        alert("Category added successfully!");
      }

      setShowForm(false);
      await loadCategories();
    } catch (err) {
      alert(err.response?.data?.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deactivate this category?")) return;

    try {
      await api.delete(`/admin/categories/${id}`);
      alert("Category deactivated successfully!");
      await loadCategories();
    } catch (err) {
      alert(err.response?.data?.message || "Could not deactivate category.");
    }
  };

  const filtered = categories.filter(category =>
    (category.category_name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="Admin">
      <div className="nex-page-heading">
        <div>
          <span className="nex-role">PLATFORM ORGANIZATION</span>
          <h1>Manage Categories</h1>
          <p>Create and manage job categories across NexHire.</p>
        </div>

        <button className="nex-primary-btn" onClick={openAdd}>
          <Plus size={17} /> Add Category
        </button>
      </div>

      <div className="nex-stats-grid">
        <div className="nex-stat-card">
          <Tags size={25} />
          <span>Total Categories</span>
          <h2>{categories.length}</h2>
        </div>

        <div className="nex-stat-card">
          <Tags size={25} />
          <span>Active Categories</span>
          <h2>{categories.filter(c => c.status !== "Inactive").length}</h2>
        </div>

        <div className="nex-stat-card">
          <Tags size={25} />
          <span>Inactive Categories</span>
          <h2>{categories.filter(c => c.status === "Inactive").length}</h2>
        </div>
      </div>

      <div className="nex-panel">
        <div className="nex-company-heading">
          <div>
            <h2>Category Directory</h2>
            <p>{filtered.length} categories found</p>
          </div>

          <button
            type="button"
            className="nex-action-btn"
            onClick={loadCategories}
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
              placeholder="Search categories..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p>Loading categories...</p>
        ) : error ? (
          <div className="nex-applications-empty">
            <p>{error}</p>
            <button
              type="button"
              className="nex-action-btn"
              onClick={loadCategories}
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
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(category => (
                  <tr key={category.category_id}>
                    <td>#{category.category_id}</td>
                    <td><strong>{category.category_name}</strong></td>
                    <td>{category.description || "—"}</td>

                    <td>
                      <span className={
                        category.status === "Inactive"
                          ? "nex-inactive-tag"
                          : "nex-status"
                      }>
                        {category.status || "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="nex-category-actions">
                        <button
                          type="button"
                          className="nex-action-btn"
                          onClick={() => openEdit(category)}
                        >
                          <Pencil size={15} /> Edit
                        </button>

                        {category.status !== "Inactive" && (
                          <button
                            type="button"
                            className="nex-delete-btn"
                            onClick={() => handleDelete(category.category_id)}
                          >
                            <X size={15} /> Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="5">No categories found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="nex-modal-overlay">
          <form className="nex-modal" onSubmit={handleSubmit}>
            <div className="nex-company-heading">
              <h2>{editingId ? "Edit Category" : "Add Category"}</h2>

              <button
                type="button"
                className="nex-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <label>
              Category Name
              <input
                required
                value={form.category_name}
                onChange={e =>
                  setForm({ ...form, category_name: e.target.value })
                }
                placeholder="e.g. Information Technology"
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Enter category description"
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={e =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>

            <div className="nex-modal-actions">
              <button
                type="button"
                className="nex-action-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="nex-primary-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Add Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
