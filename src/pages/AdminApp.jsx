import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock3,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import logo from "../assets/logo.png";
import {
  getAdminEmails,
  getUserDirectory,
  isAdminEmail,
  upsertUserRecord,
} from "../services/users/userDirectory.js";
import { firebaseConfigured } from "../services/firebase/firebaseConfig.js";
import { useStore } from "../store/useStore.js";

const formatLastSeen = (value) => {
  if (!value) return "Never";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString();
};

export default function AdminApp() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      await upsertUserRecord(user);
      const directory = await getUserDirectory();
      setUsers(directory);
    } catch (caught) {
      setError(caught?.message || "The user directory could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;

    return users.filter((item) =>
      [item.name, item.email, item.role]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [query, users]);

  const activeUsers = users.filter((item) => {
    if (!item.lastSeen) return false;
    return Date.now() - new Date(item.lastSeen).getTime() < 7 * 86400000;
  }).length;

  const adminCount = users.filter(
    (item) => item.role === "Admin" || isAdminEmail(item.email),
  ).length;

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <Link to="/dashboard" className="brand">
          <img src={logo} className="w-15" alt="OMYRA" />
          <span>OMYRA</span>
        </Link>
        <button
          type="button"
          className="button secondary compact"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={16} /> Dashboard
        </button>
      </header>

      <div className="admin-content">
        <div className="admin-title">
          <div>
            <span className="section-kicker">ADMINISTRATION</span>
            <h1>User directory</h1>
            <p>Review registered users and their latest workspace activity.</p>
          </div>
          <button
            type="button"
            className="button secondary compact"
            onClick={loadUsers}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "admin-spin" : ""} />
            Refresh
          </button>
        </div>

        <section className="admin-stat-grid">
          <article>
            <Users />
            <div>
              <span>Total users</span>
              <strong>{users.length}</strong>
            </div>
          </article>
          <article>
            <Clock3 />
            <div>
              <span>Seen in 7 days</span>
              <strong>{activeUsers}</strong>
            </div>
          </article>
          <article>
            <ShieldCheck />
            <div>
              <span>Administrators</span>
              <strong>{adminCount}</strong>
            </div>
          </article>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Users</h2>
              <p>
                {firebaseConfigured
                  ? "Synced through Firebase."
                  : "Demo directory stored in this browser."}
              </p>
            </div>
            <label className="admin-search">
              <Search />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or email"
              />
            </label>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Last seen</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="admin-empty">
                      Loading users...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="4" className="admin-empty">
                      User list unavailable. Check Firebase Firestore access.
                    </td>
                  </tr>
                ) : filteredUsers.length ? (
                  filteredUsers.map((item) => {
                    const admin = isAdminEmail(item.email);
                    return (
                      <tr key={item.id || item.email}>
                        <td>
                          <div className="admin-user">
                            <span>
                              {String(item.name || item.email)
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                            </span>
                            <div>
                              <strong>{item.name}</strong>
                              <small>{item.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className={
                              admin ? "admin-role admin" : "admin-role"
                            }
                          >
                            {admin ? "Admin" : "Member"}
                          </span>
                        </td>
                        <td>{formatLastSeen(item.lastSeen)}</td>
                        <td>
                          <span className="admin-status">
                            <i /> Active recently
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4" className="admin-empty">
                      {query
                        ? "No users match your search."
                        : "No registered users found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {getAdminEmails().length === 0 && (
          <p className="admin-env-note">
            No administrator emails are configured. Add VITE_ADMIN_EMAILS to
            .env.
          </p>
        )}
      </div>
    </main>
  );
}
