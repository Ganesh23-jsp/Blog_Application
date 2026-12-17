import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import ConfirmDialog from "../components/ConfirmDialog";
import EditStoryModal from "../components/EditStoryModal";
import PageHeader from "../components/PageHeader";
import PostCard from "../components/PostCard";
import StoryFeed from "../components/StoryFeed";
import { useAuth } from "../context/AuthContext";
import { useFeed } from "../context/FeedContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { sortByDate } from "../lib/posts";

export default function MyBlogs() {
  const { user } = useAuth();
  const { reload } = useFeed();
  const toast = useToast();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .myPosts()
      .then((data) => {
        if (!cancelled) setPosts(data.posts || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted = useMemo(() => sortByDate(posts, newestFirst), [posts, newestFirst]);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.deletePost(deleting._id);
      setPosts((current) => current.filter((p) => p._id !== deleting._id));
      reload();
      toast("Story deleted.");
      setDeleting(null);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saved = (updated) => {
    setPosts((current) => current.map((p) => (p._id === updated._id ? { ...p, ...updated, author: p.author } : p)));
    reload();
    setEditing(null);
    toast("Story updated.");
  };

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="Your workspace"
        title="Your words, gathered."
        subtitle="The stories you've put out into the world."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />
      <div className="section-head">
        <h2>Published stories</h2>
        <span>Visible to readers</span>
      </div>
      <StoryFeed
        posts={sorted}
        loading={loading}
        error={error}
        empty={{ title: "You haven't published anything yet.", text: "A blank page is a good place to begin.", to: "/newstory", action: "Write your first story" }}
        renderCard={(post) => (
          <PostCard
            key={post._id}
            post={post}
            authorName={user?.username}
            extraActions={
              <>
                <button type="button" className="pill pill--icon" onClick={() => setEditing(post)} aria-label="Edit story">
                  <Pencil size={15} aria-hidden="true" />
                </button>
                <button type="button" className="pill pill--icon pill--danger" onClick={() => setDeleting(post)} aria-label="Delete story">
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </>
            }
          />
        )}
      />

      {editing && <EditStoryModal post={editing} onClose={() => setEditing(null)} onSaved={saved} />}
      {deleting && (
        <ConfirmDialog
          title="Delete this story?"
          text="It will disappear for every reader. This can't be undone."
          confirmLabel="Delete"
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </AppShell>
  );
}
