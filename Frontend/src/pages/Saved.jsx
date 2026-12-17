import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useSaved } from "../context/SavedContext";

export default function Saved() {
  const { savedPosts, loading } = useSaved();
  const [newestFirst, setNewestFirst] = useState(true);
  // The API already returns most recently saved first.
  const list = useMemo(() => (newestFirst ? savedPosts : [...savedPosts].reverse()), [savedPosts, newestFirst]);

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="Your reading list"
        title="Worth keeping."
        subtitle="A quiet shelf for the stories you want to return to."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />
      <div className="section-head">
        <h2>Bookmarked stories</h2>
        <span>Private to you</span>
      </div>
      <StoryFeed
        posts={list}
        loading={loading}
        empty={{ title: "Nothing saved yet.", text: "Tap the bookmark on a story to keep it here.", to: "/explore", action: "Find a story" }}
      />
    </AppShell>
  );
}
