import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useFeed } from "../context/FeedContext";
import { sortByDate } from "../lib/posts";

export default function Home() {
  const { posts, loading, error } = useFeed();
  const [newestFirst, setNewestFirst] = useState(true);
  const sorted = useMemo(() => sortByDate(posts, newestFirst), [posts, newestFirst]);

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="The reading room"
        title="A good day to read."
        subtitle="Personal essays and small observations worth sitting with."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />
      <div className="section-head">
        <h2>Latest stories</h2>
        <span>{posts.length === 1 ? "1 story" : `${posts.length} stories`}</span>
      </div>
      <StoryFeed
        posts={sorted}
        loading={loading}
        error={error}
        empty={{ title: "No stories yet.", text: "Be the first to put something into the reading room.", to: "/newstory", action: "Write a story" }}
      />
    </AppShell>
  );
}
