import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import AppShell from "../components/AppShell";
import ConfirmDialog from "../components/ConfirmDialog";
import EditStoryModal from "../components/EditStoryModal";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { renderPost } from "../components/renderPost";
import { useAuth } from "../context/AuthContext";
import { useFeed } from "../context/FeedContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { sortByDate } from "../lib/posts";

/* Your own articles (landing-page style cards) and pulses, with edit and delete. */
export default function MyBlogs() {
  const { user } = useAuth();
  const { reload } = useFeed();
  const toast = useToast();

  // Store the current users posts and manage loading and error states
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  // Select the initial tab using the navigation state, if provided
  const [tab, setTab] = useState(location.state?.tab === "pulse" ? "pulse" : "article");
  const [newestFirst, setNewestFirst] = useState(true);

  // Track the post selected for editing or deletion
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  // Fetch the authenticated users posts when the component mounts
  useEffect(() => {
    let cancelled = false;
    api
      .myPosts()
      .then((data) => !cancelled && setPosts(data.posts || []))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    // Prevent state updates if the component unmounts before the request completes
    return () => {
      cancelled = true;
    };
  }, []);

  // Separate articles and pulses for independent tab filtering and display the selected post type 
  const articles = useMemo(() => posts.filter((p) => p.type !== "pulse"), [posts]);
  const pulses = useMemo(() => posts.filter((p) => p.type === "pulse"), [posts]);
  const shown = useMemo(() => sortByDate(tab === "pulse" ? pulses : articles, newestFirst), [tab, pulses, articles, newestFirst]);

  // Delete the selected post and synchronize the shared feed
  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.deletePost(deleting._id);
      setPosts((current) => current.filter((p) => p._id !== deleting._id));
      reload();
      toast("Deleted.");
      setDeleting(null);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Update the edited post in the local list and refresh the shared feed
  const saved = (updated) => {
    setPosts((current) => current.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
    reload();
    setEditing(null);
    toast("Updated.");
  };

  // Provide edit and delete actions for each post owned by the user
  const ownerButtons = (post) => (
    <>
      <button type="button" className="pill pill--icon" onClick={() => setEditing(post)} aria-label="Edit">
        <Pencil size={15} aria-hidden="true" />
      </button>
      <button type="button" className="pill pill--icon pill--danger" onClick={() => setDeleting(post)} aria-label="Delete">
        <Trash2 size={15} aria-hidden="true" />
      </button>
    </>
  );


  return (
    <AppShell rail>
      <PageHeader
        eyebrow="Your workspace"
        title="Your words,"
        accent="gathered."
        subtitle="The stories and moments you've put out into the world."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />

      {/* Switch between the user's published articles and short Pulses */}
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "article"} className={`tab${tab === "article" ? " is-on" : ""}`} onClick={() => setTab("article")}>
          Articles <span>{articles.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === "pulse"} className={`tab${tab === "pulse" ? " is-on" : ""}`} onClick={() => setTab("pulse")}>
          Pulses <span>{pulses.length}</span>
        </button>
        <span className="tabs__note">Visible to readers</span>
      </div>

      {/* Display the selected posts with the appropriate empty state and owner actions */}
      <StoryFeed
        posts={shown}
        loading={loading}
        error={error}
        layout="grid"
        empty={
          tab === "pulse"
            ? { title: "No pulses yet.", text: "Capture a small moment in under 60 characters.", to: "/newstory?type=pulse", action: "Share a Pulse" }
            : { title: "You haven't published a story yet.", text: "A blank page is a good place to begin.", to: "/newstory", action: "Write your first story" }
        }
        renderCard={(post) =>
          renderPost(post, { variant: "tile", authorName: user?.username, extraActions: ownerButtons(post) })
        }
      />

      {/* Open the editing modal for the selected post */}
      {editing && <EditStoryModal post={editing} onClose={() => setEditing(null)} onSaved={saved} />}

      {/* Ask for confirmation before permanently deleting a post */}
      {deleting && (
        <ConfirmDialog
          title={deleting.type === "pulse" ? "Delete this Pulse?" : "Delete this story?"}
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
