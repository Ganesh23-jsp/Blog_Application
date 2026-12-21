import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useSaved } from "../context/SavedContext";

export default function Saved() {
  const { savedPosts, loading } = useSaved();

  // Store the sorting order of bookmarked posts
  const [newestFirst, setNewestFirst] = useState(true);
<<<<<<< HEAD

  // Display saved posts in the selected order
=======
  // The API already returns the most recently saved first.
>>>>>>> origin/main
  const list = useMemo(() => (newestFirst ? savedPosts : [...savedPosts].reverse()), [savedPosts, newestFirst]);

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="Your reading list"
        title="Worth"
        accent="keeping."
        subtitle="A quiet shelf for the stories you want to return to."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />

      {/* Display the bookmarked section heading and its privacy information */}
      <div className="section-head">
        <h2>Bookmarked</h2>
        <span>Private to you</span>
      </div>

      {/* Render bookmarked posts with loading and empty states */}
      <StoryFeed
        posts={list}
        loading={loading}
        empty={{ title: "Nothing saved yet.", text: "Tap the bookmark on a story or Pulse to keep it here.", to: "/explore", action: "Find something to read" }}
      />
    </AppShell>
  );
}
