import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useFeed } from "../context/FeedContext";
import { describePost, sortByDate } from "../lib/posts";

export default function Explore() {
  const { posts, loading, error } = useFeed();
  const [query, setQuery] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = sortByDate(posts, newestFirst);
    if (!needle) return list;
    return list.filter((post) => {
      const { title } = describePost(post);
      const haystack = `${title} ${post.content} ${post.author?.username || ""}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [posts, query, newestFirst]);

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="The discovery desk"
        title="Find your next read."
        subtitle="Follow a curiosity. See where it takes you."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />

      <label className="searchbar glass-soft">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search stories, authors, or topics"
          aria-label="Search stories, authors, or topics"
        />
      </label>

      <div className="section-head">
        <h2>Explore stories</h2>
        <span>{results.length === 1 ? "1 story" : `${results.length} stories`}</span>
      </div>
      <StoryFeed
        posts={results}
        loading={loading}
        error={error}
        empty={
          query
            ? { title: "Nothing matches that.", text: "Try a different word, or an author's name." }
            : { title: "No stories yet.", text: "Stories will appear here as people publish them.", to: "/newstory", action: "Write a story" }
        }
      />
    </AppShell>
  );
}
