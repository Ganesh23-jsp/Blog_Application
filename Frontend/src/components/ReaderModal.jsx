import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useFeed } from "../context/FeedContext";
import { api } from "../lib/api";
import { describePost } from "../lib/posts";
import ImageLightbox from "./ImageLightbox";
import Overlay from "./Overlay";
import PostActions, { SaveButton } from "./PostActions";
import ReaderView from "./ReaderView";

/* Route element for /article/:id — the reading card on top of the current page. */
export default function ReaderModal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { byId, loading: feedLoading } = useFeed();
  const feedPost = byId.get(id);
  const [fetched, setFetched] = useState(null);
  const [error, setError] = useState("");
  const [zoomed, setZoomed] = useState(false);

  // Return to the background page when opened as a modal, otherwise go Home
  const close = () => (location.state?.background ? navigate(-1) : navigate("/home"));

<<<<<<< HEAD
  // Fetch the post directly if it is not present in the shared feed
=======
  // A shared link to a post that is not in the feed yet: load it directly.
>>>>>>> origin/main
  useEffect(() => {
    if (feedLoading || feedPost) return undefined;
    let cancelled = false;
    api
      .post(id)
      .then((data) => !cancelled && setFetched(data.post))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id, feedLoading, feedPost]);

  const post = feedPost || (fetched?._id === id ? fetched : null);

<<<<<<< HEAD
  // Count a view once per session for this post
=======
  // Count one view per post per browser session.
>>>>>>> origin/main
  useEffect(() => {
    if (!post) return;
    const key = `viewed:${post._id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still count it once per open */
    }
    api.viewPost(post._id).catch(() => {});
  }, [post]);

  if (!post) {
    return (
      <Overlay onClose={close}>
        <section className="reader reader--empty glass glass--strong" aria-busy={!error}>
          <p className={error ? "notice notice--error" : "muted"}>{error || "Opening story…"}</p>
        </section>
      </Overlay>
    );
  }

  const data = describePost(post);

  return (
    <>
      {/* Display the reader overlay and optionally open the image lightbox */}
      <Overlay onClose={close}>
        <ReaderView
          data={data}
          onClose={close}
          media={
            data.imageUrl ? (
              <button type="button" onClick={() => setZoomed(true)} aria-label="View picture larger">
                <img src={data.imageUrl} alt={`Picture for ${data.title}`} />
              </button>
            ) : null
          }
        >
          <PostActions post={post}>
            <SaveButton post={post} />
          </PostActions>
        </ReaderView>
      </Overlay>
      {zoomed && <ImageLightbox src={data.imageUrl} onClose={() => setZoomed(false)} />}
    </>
  );
}
