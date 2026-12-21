import { ArrowRight, ArrowUpRight, BookOpen, Check, ImageIcon, MessageCircle, Pencil, Sparkles, User, UserPlus, Zap } from "lucide-react";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Avatar from "../components/Avatar";
import CategoryChip from "../components/CategoryChip";
import Overlay from "../components/Overlay";
import ReaderView from "../components/ReaderView";
import Scene from "../components/Photo";
import { useAuth } from "../context/AuthContext";
import DemoConversation from "./DemoConversation";
import LandingFooter from "./LandingFooter";
import LandingNav from "./LandingNav";
import { SAMPLE_POSTS, STEPS } from "./content";

// Map step identifiers to their corresponding Lucide icons
const STEP_ICONS = { UserPlus, BookOpen, Pencil, MessageCircle, User };

export default function Landing() {
  const { isAuthed } = useAuth();

  // Track the sample story currently opened in the reader overlay
  const [open, setOpen] = useState(null);

  // Redirect authenticated users to the main application home page
  if (isAuthed) return <Navigate to="/home" replace />;

  // Use the first sample post for the featured hero preview
  const hero = SAMPLE_POSTS[0];

  return (
    <div className="landing" id="top">
      {/* Display the main landing page navigation */}
      <LandingNav />

      {/* Introduce Blogo and provide the primary navigation actions */}
      <section className="hero">
        <div className="hero__text">
          <p className="pill-tag">
            <Sparkles size={13} aria-hidden="true" /> A home for readers &amp; writers
          </p>
          <h1>
            Every Thought
            <br />
            Deserves <em>a Story.</em>
          </h1>
          <p className="hero__lead">A place to express your ideas, discover inspiring stories, and connect with people through the power of words.</p>
          <div className="hero__buttons">
            <Link to="/register" className="btn btn--blue btn--lg">
              Get Started <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/explore" className="btn btn--white btn--lg">
              <BookOpen size={16} aria-hidden="true" /> Explore Blogs
            </Link>
          </div>
        </div>

        {/* Display a visual preview of a featured story */}
        <div className="hero__visual" aria-hidden="true">
          <div className="hero__backdrop" />
          <div className="mock">
            <div className="mock__bar">
              <span />
              <span />
              <span />
              <p>
                <BookOpen size={12} /> The Reading Room
              </p>
            </div>
            <div className="mock__media">
              <Scene kind="lake" />
            </div>
            <CategoryChip category={hero.category} />
            <h3>{hero.title}</h3>
            <p className="mock__by">
              <Avatar name={hero.authorName} size={30} />{" "}
              <strong>{hero.authorName}</strong> · {hero.minutes} min read
            </p>
          </div>

          {/* Show decorative notifications representing community activity. */}
          <div className="float float--top">
            <span className="float__icon float__icon--green">
              <Check size={14} />
            </span>
            <div>
              <strong>New post published</strong>
              <span>Your story is live</span>
            </div>
          </div>
          <div className="float float--bottom">
            <span className="float__icon float__icon--purple">
              <MessageCircle size={14} />
            </span>
            <div>
              <strong>Comment received</strong>
              <span>A reader left a note</span>
            </div>
          </div>
        </div>
      </section>

      {/* Introduce the story discovery experience */}
      <section className="split" id="discover">
        <div className="split__text">
          <p className="kicker">01 / Discover</p>
          <h2>
            Discover Stories Beyond <em>Your Perspective.</em>
          </h2>
          <p>Explore a collection of thoughts, experiences, and ideas shared by people from different backgrounds. Find something interesting, discover a new perspective, and enjoy stories worth reading.</p>
          <Link to="/explore" className="link-arrow">
            Find your next read <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="split__visual">
          <div className="frame">
            <Scene kind="library" />
            <span className="frame__label">
              <BookOpen size={13} aria-hidden="true" /> The Reading Room
            </span>
          </div>
        </div>
      </section>

      {/* Display sample articles as editor's picks */}
      <section className="picks" id="picks">
        <p className="kicker">02 / Editor&apos;s picks</p>
        <h2>Stories Worth Your Time.</h2>
        <p className="section-lead">From everyday experiences to thoughtful perspectives, discover stories that make you think, learn, and explore.</p>
        <div className="picks__grid">
          {SAMPLE_POSTS.map((post) => (
            <article
              key={post.id}
              className="lcard"
              tabIndex={0}
              onClick={() => setOpen(post)}
              onKeyDown={(e) => e.key === "Enter" && setOpen(post)}
            >
              <div className="lcard__media">
                <Scene kind={post.scene} />
              </div>

              <div className="lcard__body">
                <p className="meta">
                  <CategoryChip category={post.category} />
                  <span>{post.minutes} min read</span>
                </p>

                <h3>{post.title}</h3>

                <p className="lcard__text">{post.excerpt}</p>

                <div className="lcard__foot">
                  <span className="byline">
                    <Avatar
                      name={post.authorName}
                      src={post.avatar}
                      size={30}
                    />
                    <strong>{post.authorName}</strong>
                  </span>

                  <button
                    type="button"
                    className="read-more"
                    onClick={() => setOpen(post)}
                  >
                    Read More <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Introduce the article creation and publishing experience */}
      <section className="split split--reverse" id="create">
        <div className="split__visual">
          <div className="frame frame--photo">
            <Scene kind="studio" />
          </div>

          {/* Display a decorative preview of the writing editor */}
          <div className="studio" aria-hidden="true">
            <div className="studio__bar">
              <span>
                <Pencil size={12} /> The Writing Studio
              </span>
              <em>Draft</em>
            </div>

            <div className="studio__tools">
              <b>B</b>
              <i>I</i>
              <ImageIcon size={13} />
            </div>

            <h4>Sunday, in small details</h4>
            <p>The kettle clicks off. Outside, the street begins to wake.</p>
          </div>
        </div>

        <div className="split__text">
          <p className="kicker">03 / Create &amp; Publish</p>

          <h2>
            Your Voice. Your Story. <em>Your Space.</em>
          </h2>

          <p>
            Turn your thoughts into stories. Write something meaningful, share
            an image, and let others experience your perspective.
          </p>

          <ul className="ticks">
            <li>
              <span>
                <Pencil size={14} />
              </span>
              Write text-based posts in a focused editor
            </li>

            <li>
              <span>
                <ImageIcon size={14} />
              </span>
              Tell a visual story with image-based posts
            </li>

            <li>
              <span>
                <Zap size={14} />
              </span>
              Keep a quick memory as a Pulse, in under 60 characters
            </li>
          </ul>

          <Link to="/register" className="link-arrow">
            Start writing <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Introduce the community interaction features using a demo conversation */}
      <section className="split community" id="demo">
        <div className="split__text">
          <p className="kicker">04 / Community</p>

          <h2>
            Read. React. <em>Connect.</em>
          </h2>

          <p>
            Every story creates an opportunity for connection. Appreciate posts
            with likes, join conversations through comments, and save the
            stories you want to revisit.
          </p>

          <p className="fine">
            Try the preview. Activity stays on this page and resets on reload.
          </p>
        </div>

        <div className="split__visual">
          <DemoConversation />
        </div>
      </section>

      {/* Display a quotation highlighting the purpose of storytelling */}
      <section className="quote">
        <span className="quote__mark" aria-hidden="true">
          &ldquo;
        </span>

        <blockquote>
          A story is never just words on a page; it&apos;s a piece of someone,
          waiting to connect with someone else.
        </blockquote>
      </section>

      {/* Explain the main steps involved in using Blogo */}
      <section className="how" id="about">
        <p className="kicker kicker--center">05 / How it works</p>

        <h2>From Your Thoughts to the World.</h2>

        <p className="section-lead section-lead--center">
          Your journey from reading your first story to publishing your own is
          simple.
        </p>

        <ol className="steps">
          {STEPS.map((step, index) => {
            // Resolve the icon component associated with the current step
            const Icon = STEP_ICONS[step.icon];

            return (
              <li key={step.title}>
                <span className="steps__icon">
                  <Icon size={20} aria-hidden="true" />
                </span>

                <span className="steps__num">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Encourage visitors to create an account and join Blogo */}
      <section className="cta">
        <span className="cta__spark cta__spark--a" aria-hidden="true">
          <Sparkles size={20} />
        </span>

        <h2>Your Story Starts Here.</h2>

        <p>
          Join a space where ideas are shared, stories are discovered, and every
          voice has a place.
        </p>

        <Link to="/register" className="btn btn--blue btn--lg">
          Get Started <ArrowRight size={16} aria-hidden="true" />
        </Link>

        <span className="cta__spark cta__spark--b" aria-hidden="true">
          <Sparkles size={18} />
        </span>
      </section>

      {/* Display the landing page footer and its navigation links */}
      <LandingFooter />

      {/* Open the selected sample story inside a reader overlay */}
      {open && (
        <Overlay onClose={() => setOpen(null)}>
          <ReaderView
            onClose={() => setOpen(null)}
            data={{ ...open, isPulse: false, authorImage: "" }}
            media={
              <div className="reader__scene">
                <Scene kind={open.scene} />
              </div>
            }
          >
            {/* Direct visitors to register before using story interactions */}
            <div className="reader__cta">
              <span>Sign in to like, comment and save stories.</span>

              <Link to="/register" className="btn btn--blue btn--sm">
                Get Started
              </Link>
            </div>
          </ReaderView>
        </Overlay>
      )}
    </div>
  );
}