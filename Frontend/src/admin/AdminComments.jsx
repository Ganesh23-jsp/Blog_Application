import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { adminApi } from "../lib/api";
import { timeAgo } from "../lib/posts";
import { Pagination } from "./Charts";

export default function AdminComments() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi(() => adminApi.comments({ page }), [page]);

  const remove = async (id) => {
    try {
      await adminApi.deleteComment(id);
      toast("Comment deleted.");
      reload();
    } catch (err) {
      toast(err.message);
    }
  };

  return (
    <div className="admin__content">
      <p className="admin__eyebrow">Moderation</p>
      <h1 className="admin__title">Comments</h1>
      <p className="admin__sub">The latest comments across Blogo.</p>

      {error && <p className="notice notice--error">{error}</p>}

      <div className="table-wrap" aria-busy={loading}>
        <table className="table">
          <thead>
            <tr>
              <th>Comment</th>
              <th>Author</th>
              <th>On</th>
              <th>When</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data?.comments.map((comment) => (
              <tr key={comment._id}>
                <td className="table__wrap">{comment.text}</td>
                <td>@{comment.author}</td>
                <td className="table__wrap">{comment.postTitle}</td>
                <td>{timeAgo(comment.createdAt)}</td>
                <td>
                  <button type="button" className="icon-btn icon-btn--sm pill--danger" onClick={() => remove(comment._id)} aria-label="Delete comment">
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
            {data && data.comments.length === 0 && (
              <tr>
                <td colSpan={5} className="table__empty">
                  No comments yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
}
