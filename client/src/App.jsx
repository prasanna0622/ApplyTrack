
import { useEffect, useState } from "react";
import "./App.css";
import Auth from "./Auth";

import {
  checkBackend,
  getApplications,
  addApplication,
  updateApplication,
  deleteApplication,
  getLoggedInUser,
  logoutUser,
} from "./api";

const emptyForm = {
  company: "",
  role: "",
  location: "",
  status: "Applied",
  date: "",
  interviewDate: "",
  notes: "",
};

function App() {
  const [user, setUser] = useState(getLoggedInUser());
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getApplications();
      setApplications(data || []);
    } catch (err) {
      setError(err.message || "Unable to load applications.");

      if (
        err.message?.toLowerCase().includes("token") ||
        err.message?.toLowerCase().includes("authentication")
      ) {
        logoutUser();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkConnection = async () => {
      const data = await checkBackend();
      setBackendStatus(
        data?.database === "Connected" ? "Connected" : "Disconnected"
      );
    };
    checkConnection();
  }, []);

  useEffect(() => {
    if (user) loadApplications();
  }, [user]);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setError("");
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setApplications([]);
    setEditingId(null);
    setFormData(emptyForm);
    setSearch("");
    setStatusFilter("All");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await updateApplication(editingId, formData);
      } else {
        await addApplication(formData);
      }

      resetForm();
      await loadApplications();
    } catch (err) {
      setError(err.message || "Unable to save application.");
    }
  };

  const handleEdit = (application) => {
    setEditingId(application._id);
    setFormData({
      company: application.company || "",
      role: application.role || "",
      location: application.location || "",
      status: application.status || "Applied",
      date: application.date || "",
      interviewDate: application.interviewDate || "",
      notes: application.notes || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteApplication(id);
      await loadApplications();
    } catch (err) {
      setError(err.message || "Unable to delete application.");
    }
  };

  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      application.company?.toLowerCase().includes(searchText) ||
      application.role?.toLowerCase().includes(searchText) ||
      application.location?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const total = applications.length;
  const applied = applications.filter(
    (app) => app.status === "Applied"
  ).length;
  const interviews = applications.filter(
    (app) => app.status === "Interview"
  ).length;
  const selected = applications.filter(
    (app) => app.status === "Selected"
  ).length;

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>ApplyTrack</h2>
        <p style={styles.sidebarText}>JOB APPLICATION MANAGER</p>

        <div style={styles.sidebarItem}>▦ &nbsp; Dashboard</div>
        <div style={styles.sidebarItem}>▤ &nbsp; My Applications</div>

        <div style={styles.sidebarBottom}>
          <p style={styles.userName}>{user.name}</p>
          <p style={styles.userEmail}>{user.email}</p>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>Dashboard</h1>
            <p style={styles.muted}>
              Welcome back, {user.name}! Here's your job search overview.
            </p>
          </div>

          <div style={styles.connection}>
            <span
              style={{
                ...styles.statusDot,
                background:
                  backendStatus === "Connected" ? "#16a34a" : "#f59e0b",
              }}
            />
            Backend: {backendStatus}
          </div>
        </header>

        {error && <div style={styles.error}>{error}</div>}

        <section style={styles.stats}>
          <StatCard title="Total Applications" value={total} />
          <StatCard title="Applied" value={applied} />
          <StatCard title="Interviews" value={interviews} />
          <StatCard title="Selected" value={selected} />
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>
            {editingId ? "Edit Application" : "Add New Application"}
          </h2>

          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              style={styles.input}
              name="company"
              placeholder="Company Name"
              value={formData.company}
              onChange={handleChange}
              required
            />

            <input
              style={styles.input}
              name="role"
              placeholder="Job Role"
              value={formData.role}
              onChange={handleChange}
              required
            />

            <input
              style={styles.input}
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
            />

            <select
              style={styles.input}
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>

            <label style={styles.fieldLabel}>
              Application Date
              <input
                style={styles.input}
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
            </label>

            <label style={styles.fieldLabel}>
              Interview Date
              <input
                style={styles.input}
                type="date"
                name="interviewDate"
                value={formData.interviewDate}
                onChange={handleChange}
              />
            </label>

            <textarea
              style={styles.textarea}
              name="notes"
              placeholder="Notes (e.g. HR contact, interview preparation, follow-up details)"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
            />

            <button style={styles.primaryButton} type="submit">
              {editingId ? "Update Application" : "Add Application"}
            </button>

            {editingId && (
              <button
                style={styles.cancelButton}
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </form>
        </section>

        <section style={styles.panel}>
          <div style={styles.tableHeader}>
            <div>
              <h2 style={styles.sectionTitle}>My Applications</h2>
              <p style={styles.muted}>
                Track and manage all your job applications.
              </p>
            </div>

            <button style={styles.refreshButton} onClick={loadApplications}>
              Refresh
            </button>
          </div>

          <div style={styles.filters}>
            <input
              style={{ ...styles.input, flex: 1 }}
              placeholder="Search company, role or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              style={{ ...styles.input, width: "180px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <p style={styles.muted}>Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <p style={styles.empty}>
              No applications found. Add your first job application above.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Company</th>
                    <th style={styles.th}>Role</th>
                    <th style={styles.th}>Location</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Application Date</th>
                    <th style={styles.th}>Interview Date</th>
                    <th style={styles.th}>Notes</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((application) => (
                    <tr key={application._id}>
                      <td style={styles.td}>{application.company}</td>
                      <td style={styles.td}>{application.role}</td>
                      <td style={styles.td}>
                        {application.location || "—"}
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.statusPill,
                            background:
                              application.status === "Selected"
                                ? "#dcfce7"
                                : application.status === "Rejected"
                                ? "#fee2e2"
                                : application.status === "Interview"
                                ? "#dbeafe"
                                : "#f1f5f9",
                            color:
                              application.status === "Selected"
                                ? "#166534"
                                : application.status === "Rejected"
                                ? "#991b1b"
                                : application.status === "Interview"
                                ? "#1d4ed8"
                                : "#475569",
                          }}
                        >
                          {application.status}
                        </span>
                      </td>
                      <td style={styles.td}>{application.date || "—"}</td>
                      <td style={styles.td}>
                        {application.interviewDate || "—"}
                      </td>
                      <td style={{ ...styles.td, whiteSpace: "normal", minWidth: "160px" }}>
                        {application.notes || "—"}
                      </td>
                      <td style={styles.td}>
                        <button
                          style={styles.editButton}
                          onClick={() => handleEdit(application)}
                        >
                          Edit
                        </button>
                        <button
                          style={styles.deleteButton}
                          onClick={() => handleDelete(application._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer style={styles.footer}>
          ApplyTrack — Job Application Management System
        </footer>
      </main>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div style={styles.statCard}>
      <p style={styles.statTitle}>{title}</p>
      <h2 style={styles.statValue}>{value}</h2>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#f1f5f9",
    color: "#1e293b",
    fontFamily: "Arial, sans-serif",
  },
  sidebar: {
    width: "240px",
    minHeight: "100vh",
    background: "#111c35",
    color: "#fff",
    padding: "28px 20px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
  },
  logo: { color: "#60a5fa", margin: "0 0 8px" },
  sidebarText: {
    fontSize: "10px",
    color: "#94a3b8",
    letterSpacing: "1px",
    marginBottom: "35px",
  },
  sidebarItem: {
    padding: "13px 10px",
    background: "#243653",
    borderRadius: "7px",
    marginBottom: "10px",
    fontSize: "14px",
  },
  sidebarBottom: { marginTop: "auto", overflowWrap: "anywhere" },
  userName: { fontWeight: "bold", marginBottom: "5px" },
  userEmail: { fontSize: "12px", color: "#94a3b8" },
  logoutButton: {
    width: "100%",
    padding: "11px",
    border: "1px solid #64748b",
    background: "transparent",
    color: "white",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "12px",
  },
  main: { flex: 1, padding: "32px", minWidth: 0 },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "25px",
  },
  pageTitle: { margin: "0 0 7px", fontSize: "28px" },
  muted: { color: "#64748b", fontSize: "14px" },
  connection: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "#475569",
  },
  statusDot: { width: "9px", height: "9px", borderRadius: "50%" },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },
  statCard: {
    background: "white",
    padding: "22px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(15,23,42,0.05)",
  },
  statTitle: { color: "#64748b", fontSize: "13px", margin: 0 },
  statValue: { fontSize: "28px", margin: "12px 0 0", color: "#2563eb" },
  panel: {
    background: "white",
    padding: "24px",
    borderRadius: "10px",
    marginBottom: "25px",
    boxShadow: "0 2px 8px rgba(15,23,42,0.05)",
  },
  sectionTitle: { margin: "0 0 15px", fontSize: "19px" },
  form: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "12px",
  },
  input: {
    width: "100%",
    minWidth: 0,
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    background: "white",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  fieldLabel: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    fontSize: "13px",
    color: "#475569",
  },
  textarea: {
    gridColumn: "1 / -1",
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    fontFamily: "Arial, sans-serif",
    fontSize: "14px",
    resize: "vertical",
    boxSizing: "border-box",
  },
  primaryButton: {
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    padding: "12px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  cancelButton: {
    background: "#e2e8f0",
    color: "#334155",
    border: "none",
    borderRadius: "6px",
    padding: "12px",
    cursor: "pointer",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },
  refreshButton: {
    padding: "10px 16px",
    background: "#eff6ff",
    color: "#1d4ed8",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  filters: {
    display: "flex",
    gap: "12px",
    margin: "20px 0",
    flexWrap: "wrap",
  },
  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },
  th: {
    padding: "13px 10px",
    background: "#f8fafc",
    color: "#475569",
    fontSize: "13px",
    borderBottom: "1px solid #e2e8f0",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "14px 10px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },
  statusPill: {
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "bold",
  },
  editButton: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "none",
    padding: "7px 10px",
    borderRadius: "5px",
    cursor: "pointer",
    marginRight: "6px",
  },
  deleteButton: {
    background: "#fee2e2",
    color: "#b91c1c",
    border: "none",
    padding: "7px 10px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    padding: "25px",
    color: "#64748b",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "18px",
  },
  footer: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "12px",
    padding: "15px",
  },
};

export default App;
