import { Ban, CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { adminApi } from "../lib/api";
import { Pagination } from "./Charts";

const day = (value) => (value ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");

export default function AdminUsers() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useApi(() => adminApi.users({ page, status, search: term }), [page, status, term]);

  const toggleBlock = async (user) => {
    try {
      await adminApi.setBlocked(user._id, !user.isBlocked);
      toast(user.isBlocked ? "User unblocked." : "User blocked.");
      reload();
    } catch (err) {
      toast(err.message);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await adminApi.deleteUser(deleting._id);
      toast("User deleted.");
      setDeleting(null);
      reload();
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin__content">
      <p className="admin__eyebrow">Moderation</p>
      <h1 className="admin__title">Users</h1>
      <p className="admin__sub">Block someone to sign them out and stop them signing in. Deleting removes their stories, comments and bookmarks.</p>

      <form
        className="admin__filters"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setTerm(search.trim());
        }}
      >
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search username or email" aria-label="Search users" />
        <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
          <option value="">All users</option>
          <option value="blocked">Blocked only</option>
        </select>
        <button type="submit" className="btn btn--blue btn--sm">
          Search
        </button>
      </form>

      {error && <p className="notice notice--error">{error}</p>}

      <div className="table-wrap" aria-busy={loading}>
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th className="num">Posts</th>
              <th>Joined</th>
              <th>Last sign-in</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data?.users.map((user) => (
              <tr key={user._id}>
                <td>
                  <strong>@{user.username}</strong>
                  <span className="table__sub">{user.email}</span>
                </td>
                <td className="num">{user.postCount}</td>
                <td>{day(user.createdAt)}</td>
                <td>{day(user.lastLoginAt)}</td>
                <td>
                  <span className={`badge ${user.isBlocked ? "badge--blocked" : "badge--active"}`}>{user.isBlocked ? "Blocked" : "Active"}</span>
                </td>
                <td className="table__actions">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => toggleBlock(user)}>
                    {user.isBlocked ? <CheckCircle2 size={14} aria-hidden="true" /> : <Ban size={14} aria-hidden="true" />}
                    {user.isBlocked ? "Unblock" : "Block"}
                  </button>
                  <button type="button" className="icon-btn icon-btn--sm pill--danger" onClick={() => setDeleting(user)} aria-label={`Delete ${user.username}`}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
            {data && data.users.length === 0 && (
              <tr>
                <td colSpan={6} className="table__empty">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      {deleting && (
        <ConfirmDialog title={`Delete @${deleting.username}?`} text="Their account, stories, comments and bookmarks will be removed for good." confirmLabel="Delete user" busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </div>
  );
}
