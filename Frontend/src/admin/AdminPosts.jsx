import { Trash2 } from "lucide-react";
import { useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { adminApi } from "../lib/api";
import { Pagination } from "./Charts";

export default function AdminPosts() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useApi(() => adminApi.posts({ page, type, search: term }), [page, type, term]);

  // Delete the selected post and refresh the current results
  const remove = async () => {
    setBusy(true);

    try {
      await adminApi.deletePost(deleting._id);
      toast("Post deleted.");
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
      <h1 className="admin__title">Articles &amp; Pulses</h1>
      <p className="admin__sub">Every post on Blogo. Deleting a post also removes its comments and bookmarks.</p>

      {/* Allow administrators to search and filter posts */}
      <form
        className="admin__filters"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setTerm(search.trim());
        }}
      >
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or text" aria-label="Search posts" />
        <select className="input" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} aria-label="Type">
          <option value="">All types</option>
          <option value="article">Articles</option>
          <option value="pulse">Pulses</option>
        </select>

        <button type="submit" className="btn btn--blue btn--sm">
          Search
        </button>
      </form>

      {/* Display errors returned while fetching posts */}
      {error && <p className="notice notice--error">{error}</p>}

      <div className="table-wrap" aria-busy={loading}>
        <table className="table">
          <thead>
            <tr>
              <th>Post</th>
              <th>Type</th>
              <th>Author</th>
              <th className="num">Views</th>
              <th className="num">Likes</th>
              <th className="num">Comments</th>
              <th className="num">Saves</th>
              <th>Date</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {/* Display posts with their authors and engagement statistics */}
            {data?.posts.map((post) => (
              <tr key={post._id}>
                <td>
                  <strong>{post.title || post.preview || "Untitled"}</strong>
                  <span className="table__sub">{post.category}</span>
                </td>
                <td>
                  <span className={`badge badge--${post.type}`}>{post.type === "pulse" ? "Pulse" : "Article"}</span>
                </td>
                <td>@{post.author?.username || "deleted"}</td>
                <td className="num">{post.views}</td>
                <td className="num">{post.likesCount}</td>
                <td className="num">{post.commentsCount}</td>
                <td className="num">{post.savesCount}</td>
                <td>{new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                <td>
                  <button type="button" className="icon-btn icon-btn--sm pill--danger" onClick={() => setDeleting(post)} aria-label="Delete post">
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}

            {/* Display an empty state when no posts match the selected filters */}
            {data && data.posts.length === 0 && (
              <tr>
                <td colSpan={9} className="table__empty">
                  No posts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      {/* Confirm the deletion before permanently removing the selected post */}
      {deleting && (
        <ConfirmDialog title="Delete this post?" text="The post, its comments and its bookmarks will be removed for good." confirmLabel="Delete" busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </div>
  );
}