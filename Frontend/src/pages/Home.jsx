import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useFeed } from "../context/FeedContext";
import { sortByDate } from "../lib/posts";

/* The home feed shows long-form articles. Quick memories live on the Pulse page. */
export default function Home() {
  const { posts, loading, error } = useFeed();

  // Store the sorting order of stories
  const [newestFirst, setNewestFirst] = useState(true);

  // Filter out pulse posts and sort the remaining articles by date
  const articles = useMemo(
    () => sortByDate(posts.filter((post) => post.type !== "pulse"), newestFirst),
    [posts, newestFirst]
  );

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="The reading room"
        title="A good day to"
        accent="read."
        subtitle="Personal essays and small observations worth sitting with."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />

      {/* Display the article section heading and total story count */}
      <div className="section-head">
        <h2>Latest stories</h2>
        <span>{articles.length === 1 ? "1 story" : `${articles.length} stories`}</span>
      </div>

      {/* Render stories along with loading, error, and empty states */}
      <StoryFeed
        posts={articles}
        loading={loading}
        error={error}
        empty={{ title: "No stories yet.", text: "Be the first to put something into the reading room.", to: "/newstory", action: "Write a story" }}
      />
    </AppShell>
  );
}
