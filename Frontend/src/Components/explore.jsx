import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserRound, Heart } from "lucide-react";
import Nav from "./nav";
import ImageLightbox from "./ImageLightbox";
import "../Style/explore.css";

function Explore() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [likingPostId, setLikingPostId] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);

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
                            </footer>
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

export default Explore;
