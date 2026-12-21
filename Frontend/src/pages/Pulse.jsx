import { Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useFeed } from "../context/FeedContext";
import { sortByDate } from "../lib/posts";

/* Pulse = quick memories, each at most 60 characters. */
export default function Pulse() {
  const { posts, loading, error } = useFeed();

  // Manage the sorting order of Pulse posts
  const [newestFirst, setNewestFirst] = useState(true);

  // Filter Pulse posts and sort them by date
  const pulses = useMemo(
    () => sortByDate(posts.filter((post) => post.type === "pulse"), newestFirst),
    [posts, newestFirst]
  );

  return (
    <AppShell>
      <PageHeader
        eyebrow="Quick memories"
        title="Little moments,"
        accent="kept."
        subtitle="Snapshots of a day in under 60 characters. Read a few, or leave your own."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      >
        {/* Navigate to the new story page with Pulse type selected. */}
        <Link to="/newstory?type=pulse" className="btn btn--primary pulse-cta">
          <Zap size={15} aria-hidden="true" /> New Pulse
        </Link>
      </PageHeader>

      {/* Display the Pulse section heading and total post count */}
      <div className="section-head">
        <h2>Latest pulses</h2>
        <span>{pulses.length === 1 ? "1 pulse" : `${pulses.length} pulses`}</span>
      </div>

      {/* Render Pulse posts with loading, error, and empty states */}
      <StoryFeed
        posts={pulses}
        loading={loading}
        error={error}
        layout="grid"
        empty={{
          title: "No pulses yet.", text: "Capture a small moment in under 60 characters.",
          to: "/newstory?type=pulse",
          action: "Share a Pulse",
        }}
      />
    </AppShell>
  );
}