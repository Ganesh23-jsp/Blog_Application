import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Nav from "./nav";
import "../Style/create.css";

function CreateBlog() {
    const [content, setContent] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    function handleImageChange(event) {
        const file = event.target.files?.[0] ?? null;
        setImage(file);
        setPreview(file ? URL.createObjectURL(file) : "");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!content.trim() && !image) {
            setError("Add some text or choose an image to create a post.");
            return;
        }

        const token = sessionStorage.getItem("token");
        if (!token) {
            setError("Please log in before creating a post.");
            return;
        }

        const formData = new FormData();
        formData.append("content", content);
        if (image) {
            formData.append("image", image);
        }

        setSubmitting(true);
        try {
            const response = await fetch("/api/posts", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to create the post.");
                return;
            }

            setSuccess(true);
        } catch {
            setError("Unable to reach the server. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <Nav />
            <main className="create-container">
                <form className="blog-box" onSubmit={handleSubmit}>
                    {success ? (
                        <section className="create-success">
                            <h1>Post published successfully</h1>
                            <Link to="/myblog">View your posts</Link>
                            <button type="button" onClick={() => navigate("/")}>Go home</button>
                        </section>
                    ) : (
                        <>
                            <h1>Create a post</h1>
                            <label htmlFor="post-content">What would you like to share?</label>
                            <textarea
                                id="post-content"
                                placeholder="Write your post"
                                value={content}
                                onChange={(event) => setContent(event.target.value)}
                                rows="8"
                            />

                            <label htmlFor="post-image">Image (optional)</label>
                            <input
                                id="post-image"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                            {preview && <img className="create-image-preview" src={preview} alt="Selected post preview" />}

                            {error && <p className="error" role="alert">{error}</p>}
                            <button type="submit" disabled={submitting}>
                                {submitting ? "Publishing..." : "Publish post"}
                            </button>
                        </>
                    )}
                </form>
            </main>
        </>
    );
}

export default CreateBlog;
