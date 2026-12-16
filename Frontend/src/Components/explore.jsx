import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserRound, Heart, MessageCircle, Trash2, X } from "lucide-react";
import Nav from "./nav";
import ImageLightbox from "./ImageLightbox";
import "../Style/explore.css";

function getCurrentUserId() {
    const token = sessionStorage.getItem("token");
    if (!token) return "";

    try {
        const payload = token.split(".")[1];
        const decoded = JSON.parse(window.atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
        return decoded.userId || "";
    } catch {
        return "";
    }
}

function CommentPanel({
    post,
    comments,
    commentInput,
    loading,
    submitting,
    deletingCommentId,
    error,
    onClose,
    onInputChange,
    onSubmit,
    onDelete
}) {
    const currentUserId = getCurrentUserId();

    return (
        <>
            <button
                className="explore-comments-backdrop"
                type="button"
                onClick={onClose}
                aria-label="Close comments"
            />
            <aside
                className="explore-comments-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="explore-comments-title"
            >
                <header className="explore-comments-header">
                    <div>
                        <h2 id="explore-comments-title">Comments</h2>
                        <p>On {post.author?.username || "Unknown author"}'s post</p>
                    </div>
                    <button className="explore-comments-close" type="button" onClick={onClose} aria-label="Close comments">
                        <X size={20} aria-hidden="true" />
                    </button>
                </header>

                {loading && <p className="explore-comment-status">Loading comments...</p>}
                {!loading && comments.length === 0 && (
                    <p className="explore-comment-status">No comments yet.</p>
                )}
                <div className="explore-comment-list">
                    {comments.map((comment) => {
                        const authorId = typeof comment.author === "object"
                            ? comment.author._id
                            : comment.author;
                        const canDelete = Boolean(
                            currentUserId && authorId && currentUserId === authorId.toString()
                        );

                        return (
                            <div className="explore-comment" key={comment._id}>
                                {comment.author?.profileImage ? (
                                    <img src={comment.author.profileImage} alt="" />
                                ) : (
                                    <UserRound size={28} aria-hidden="true" />
                                )}
                                <div className="explore-comment-body">
                                    <div className="explore-comment-meta">
                                        <strong>{comment.author?.username || "Unknown author"}</strong>
                                        <time dateTime={comment.createdAt}>
                                            {new Date(comment.createdAt).toLocaleDateString()}
                                        </time>
                                    </div>
                                    <p>{comment.text}</p>
                                </div>
                                {canDelete && (
                                    <button
                                        className="explore-comment-delete"
                                        type="button"
                                        onClick={() => onDelete(comment._id)}
                                        disabled={deletingCommentId === comment._id}
                                        aria-label="Delete comment"
                                    >
                                        <Trash2 size={16} aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {error && (
                    <p className="explore-comment-error" role="alert">
                        {error}
                        {error === "Log in to add a comment." && <> <Link to="/login">Log in</Link></>}
                    </p>
                )}
                <form className="explore-comment-form" onSubmit={onSubmit}>
                    <label htmlFor={`comment-${post._id}`}>Add a comment</label>
                    <textarea
                        id={`comment-${post._id}`}
                        value={commentInput}
                        onChange={(event) => onInputChange(event.target.value)}
                        placeholder="Write a comment..."
                        rows="3"
                    />
                    <button type="submit" disabled={submitting}>
                        {submitting ? "Posting..." : "Post comment"}
                    </button>
                </form>
            </aside>
        </>
    );
}

function Explore() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [likingPostId, setLikingPostId] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [comments, setComments] = useState({});
    const [commentInputs, setCommentInputs] = useState({});
    const [loadingComments, setLoadingComments] = useState({});
    const [submittingCommentId, setSubmittingCommentId] = useState("");
    const [deletingCommentId, setDeletingCommentId] = useState("");
    const [commentErrors, setCommentErrors] = useState({});
    const [activeCommentsPostId, setActiveCommentsPostId] = useState("");

    useEffect(() => {
        async function loadPosts() {
            try {
                const token = sessionStorage.getItem("token");
                const response = await fetch("/api/posts", {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || "Unable to load posts.");
                    return;
                }

                setPosts(data.posts);
            } catch {
                setError("Unable to reach the server. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        loadPosts();
    }, []);

    useEffect(() => {
        posts.forEach((post) => {
            setLoadingComments((current) => ({ ...current, [post._id]: true }));
            fetch(`/api/comments/${post._id}`)
                .then((response) => response.json().then((data) => ({ response, data })))
                .then(({ response, data }) => {
                    if (!response.ok) {
                        setCommentErrors((current) => ({
                            ...current,
                            [post._id]: data.message || "Unable to load comments."
                        }));
                        return;
                    }
                    setComments((current) => ({ ...current, [post._id]: data.comments }));
                })
                .catch(() => {
                    setCommentErrors((current) => ({
                        ...current,
                        [post._id]: "Unable to reach the server. Please try again."
                    }));
                })
                .finally(() => {
                    setLoadingComments((current) => ({ ...current, [post._id]: false }));
                });
        });
    }, [posts]);

    async function addComment(postId) {
        const token = sessionStorage.getItem("token");
        const text = (commentInputs[postId] || "").trim();
        if (!token) {
            setCommentErrors((current) => ({
                ...current,
                [postId]: "Log in to add a comment."
            }));
            return;
        }
        if (!text) {
            setCommentErrors((current) => ({
                ...current,
                [postId]: "Comment text is required."
            }));
            return;
        }

        setSubmittingCommentId(postId);
        setCommentErrors((current) => ({ ...current, [postId]: "" }));
        try {
            const response = await fetch(`/api/comments/${postId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text })
            });
            const data = await response.json();
            if (!response.ok) {
                setCommentErrors((current) => ({
                    ...current,
                    [postId]: data.message || "Unable to add comment."
                }));
                return;
            }

            setComments((current) => ({
                ...current,
                [postId]: [data.comment, ...(current[postId] || [])]
            }));
            setCommentInputs((current) => ({ ...current, [postId]: "" }));
        } catch {
            setCommentErrors((current) => ({
                ...current,
                [postId]: "Unable to reach the server. Please try again."
            }));
        } finally {
            setSubmittingCommentId("");
        }
    }

    async function deleteComment(postId, commentId) {
        const token = sessionStorage.getItem("token");
        if (!token) return;

        setDeletingCommentId(commentId);
        setCommentErrors((current) => ({ ...current, [postId]: "" }));
        try {
            const response = await fetch(`/api/comments/${commentId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) {
                setCommentErrors((current) => ({
                    ...current,
                    [postId]: data.message || "Unable to delete comment."
                }));
                return;
            }
            setComments((current) => ({
                ...current,
                [postId]: (current[postId] || []).filter((comment) => comment._id !== commentId)
            }));
        } catch {
            setCommentErrors((current) => ({
                ...current,
                [postId]: "Unable to reach the server. Please try again."
            }));
        } finally {
            setDeletingCommentId("");
        }
    }

    async function likePost(postId) {
        const token = sessionStorage.getItem("token");
        if (!token) {
            setError("Log in to like a post.");
            return;
        }

        setError("");
        setLikingPostId(postId);
        try {
            const response = await fetch(`/api/posts/${postId}/like`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to like this post.");
                return;
            }

            setPosts((currentPosts) =>
                currentPosts.map((post) =>
                    post._id === postId
                        ? {
                            ...post,
                            likesCount: data.post.likesCount,
                            isLikedByCurrentUser: true
                        }
                        : post
                )
            );
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setLikingPostId("");
        }
    }

    return (
        <>
            <Nav />
            <main className="explore-container">
                <header className="explore-heading">
                    <h1>Explore posts</h1>
                    <p>Discover what the community is sharing.</p>
                </header>

                {error && (
                    <p className="explore-message explore-error" role="alert">
                        {error}
                        {error === "Log in to like a post." && <> <Link to="/login">Log in</Link></>}
                    </p>
                )}
                {loading && <p className="explore-message">Loading posts...</p>}
                {!loading && !error && posts.length === 0 && (
                    <p className="explore-message">There are no posts yet. Check back later.</p>
                )}

                <section className="explore-list" aria-label="Recent posts">
                    {posts.map((post) => (
                        <article className="explore-card" key={post._id}>
                            <header className="explore-author">
                                {post.author?.profileImage ? (
                                    <img src={post.author.profileImage} alt="" />
                                ) : (
                                    <UserRound aria-hidden="true" />
                                )}
                                <span>{post.author?.username || "Unknown author"}</span>
                            </header>
                            {post.imageUrl && (
                                <button
                                    className="explore-image-trigger"
                                    type="button"
                                    onClick={() => setSelectedImage({ src: post.imageUrl, alt: "Post image" })}
                                    aria-label="View full-size post image"
                                >
                                    <img className="explore-image" src={post.imageUrl} alt="Post" />
                                </button>
                            )}
                            {post.content && <p className="explore-content">{post.content}</p>}
                            <footer className="explore-footer">
                                <time dateTime={post.createdAt}>
                                    {new Date(post.createdAt).toLocaleDateString()}
                                </time>
                                <div className="explore-post-actions">
                                    <button
                                        className="explore-comments-trigger"
                                        type="button"
                                        onClick={() => setActiveCommentsPostId(post._id)}
                                        aria-label={`View ${comments[post._id]?.length ?? 0} comments`}
                                    >
                                        <MessageCircle size={18} aria-hidden="true" />
                                        <span>{comments[post._id]?.length ?? 0} comments</span>
                                    </button>
                                <button
                                    className={`explore-like ${post.isLikedByCurrentUser ? "is-liked" : ""}`}
                                    type="button"
                                    onClick={() => likePost(post._id)}
                                    disabled={likingPostId === post._id || post.isLikedByCurrentUser}
                                    aria-pressed={Boolean(post.isLikedByCurrentUser)}
                                    aria-label={
                                        post.isLikedByCurrentUser
                                            ? `You liked the post by ${post.author?.username || "unknown author"}`
                                            : `Like post by ${post.author?.username || "unknown author"}`
                                    }
                                >
                                    <Heart size={18} aria-hidden="true" />
                                    <span>
                                        {post.isLikedByCurrentUser
                                            ? `Liked · ${post.likesCount ?? 0}`
                                            : post.likesCount ?? 0}
                                    </span>
                                </button>
                                </div>
                            </footer>
                        </article>
                    ))}
                </section>
            </main>
            {activeCommentsPostId && posts.some((post) => post._id === activeCommentsPostId) && (
                <CommentPanel
                    post={posts.find((post) => post._id === activeCommentsPostId)}
                    comments={comments[activeCommentsPostId] || []}
                    commentInput={commentInputs[activeCommentsPostId] || ""}
                    loading={loadingComments[activeCommentsPostId]}
                    submitting={submittingCommentId === activeCommentsPostId}
                    deletingCommentId={deletingCommentId}
                    error={commentErrors[activeCommentsPostId]}
                    onClose={() => setActiveCommentsPostId("")}
                    onInputChange={(value) =>
                        setCommentInputs((current) => ({
                            ...current,
                            [activeCommentsPostId]: value
                        }))
                    }
                    onSubmit={(event) => {
                        event.preventDefault();
                        addComment(activeCommentsPostId);
                    }}
                    onDelete={(commentId) => deleteComment(activeCommentsPostId, commentId)}
                />
            )}
            {selectedImage && (
                <ImageLightbox
                    src={selectedImage.src}
                    alt={selectedImage.alt}
                    onClose={() => setSelectedImage(null)}
                />
            )}
        </>
    );
}

export default Explore;
