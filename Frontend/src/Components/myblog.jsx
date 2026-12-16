import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Nav from "./nav";
import ImageLightbox from "./ImageLightbox";
import "../Style/myblog.css";

function MyBlog() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingPostId, setEditingPostId] = useState("");
    const [editedContent, setEditedContent] = useState("");
    const [editedImage, setEditedImage] = useState(null);
    const [saving, setSaving] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        async function loadPosts() {
            const token = sessionStorage.getItem("token");
            if (!token) {
                setError("Log in to see your posts.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch("/api/posts/my-posts", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || "Unable to load your posts.");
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

    function startEditing(post) {
        setEditingPostId(post._id);
        setEditedContent(post.content || "");
        setEditedImage(null);
        setError("");
    }

    async function savePost(postId) {
        const token = sessionStorage.getItem("token");
        if (!token) {
            setError("Log in to update your posts.");
            return;
        }

        const formData = new FormData();
        formData.append("content", editedContent);
        if (editedImage) {
            formData.append("image", editedImage);
        }

        setSaving(true);
        setError("");
        try {
            const response = await fetch(`/api/posts/${postId}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to update the post.");
                return;
            }

            setPosts((currentPosts) =>
                currentPosts.map((post) => post._id === postId ? data.post : post)
            );
            setEditingPostId("");
            setEditedImage(null);
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    async function deletePost(postId) {
        if (!window.confirm("Delete this post? This cannot be undone.")) {
            return;
        }

        const token = sessionStorage.getItem("token");
        if (!token) {
            setError("Log in to delete your posts.");
            return;
        }

        setError("");
        try {
            const response = await fetch(`/api/posts/${postId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to delete the post.");
                return;
            }

            setPosts((currentPosts) => currentPosts.filter((post) => post._id !== postId));
        } catch {
            setError("Unable to reach the server. Please try again.");
        }
    }

    return (
        <>
            <Nav />
            <main className="myblog-container">
                <header className="myblog-heading">
                    <h1>My posts</h1>
                    <Link to="/createblog">Create a post</Link>
                </header>

                {error && (
                    <p className="myblog-message myblog-error" role="alert">
                        {error}
                        {!sessionStorage.getItem("token") && <> <Link to="/login">Log in</Link></>}
                    </p>
                )}
                {loading && <p className="myblog-message">Loading your posts...</p>}
                {!loading && !error && posts.length === 0 && (
                    <p className="myblog-message">
                        You have not published any posts yet. <Link to="/createblog">Create your first post.</Link>
                    </p>
                )}

                <section className="myblog-list" aria-label="Your posts">
                    {posts.map((post) => (
                        <article className="myblog-card" key={post._id}>
                            {editingPostId === post._id ? (
                                <div className="myblog-editor">
                                    <label htmlFor={`content-${post._id}`}>Post content</label>
                                    <textarea
                                        id={`content-${post._id}`}
                                        value={editedContent}
                                        onChange={(event) => setEditedContent(event.target.value)}
                                        rows="6"
                                    />
                                    {post.imageUrl && !editedImage && (
                                        <button
                                            className="myblog-preview-trigger"
                                            type="button"
                                            onClick={() => setSelectedImage({ src: post.imageUrl, alt: "Current post image" })}
                                            aria-label="View full-size current image"
                                        >
                                            <img src={post.imageUrl} alt="Current post" />
                                        </button>
                                    )}
                                    <label htmlFor={`image-${post._id}`}>Replace image (optional)</label>
                                    <input
                                        id={`image-${post._id}`}
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) => setEditedImage(event.target.files?.[0] ?? null)}
                                    />
                                    <div className="myblog-actions">
                                        <button type="button" onClick={() => savePost(post._id)} disabled={saving}>
                                            Save changes
                                        </button>
                                        <button type="button" className="myblog-secondary" onClick={() => setEditingPostId("")}>
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {post.imageUrl && (
                                        <button
                                            className="myblog-image-trigger"
                                            type="button"
                                            onClick={() => setSelectedImage({ src: post.imageUrl, alt: "Post image" })}
                                            aria-label="View full-size post image"
                                        >
                                            <img className="myblog-image" src={post.imageUrl} alt="Post" />
                                        </button>
                                    )}
                                    {post.content && <p className="myblog-content">{post.content}</p>}
                                    <div className="myblog-meta">
                                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                        <span>{post.likesCount ?? 0} likes</span>
                                    </div>
                                    <div className="myblog-actions">
                                        <button type="button" onClick={() => startEditing(post)}>Edit</button>
                                        <button type="button" className="myblog-delete" onClick={() => deletePost(post._id)}>
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </article>
                    ))}
                </section>
            </main>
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

export default MyBlog;
