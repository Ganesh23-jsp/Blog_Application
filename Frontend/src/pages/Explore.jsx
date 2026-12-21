import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import StoryFeed from "../components/StoryFeed";
import { useFeed } from "../context/FeedContext";
import { CATEGORIES, describePost, sortByDate } from "../lib/posts";

// Available content types for filtering stories
const KINDS = [
  { value: "all", label: "All" },
  { value: "article", label: "Articles" },
  { value: "pulse", label: "Pulses" },
];

export default function Explore() {
  // Store the query , kind , category and newest post
  const { posts, loading, error } = useFeed();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [category, setCategory] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);

  // Filter and sort posts based on the selected search criteria
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return sortByDate(posts, newestFirst).filter((post) => {
      if (kind === "pulse" && post.type !== "pulse") return false;
      if (kind === "article" && post.type === "pulse") return false;
      if (category && (post.category || "Life & culture") !== category) return false;

      if (!needle) return true;

      // Search across article titles, content, authors, and categories
      const { title } = describePost(post);
      return `${title} ${post.content} ${post.author?.username || ""} ${post.category || ""}`.toLowerCase().includes(needle);
    });
  }, [posts, query, kind, category, newestFirst]);

  return (
    <AppShell rail>
      <PageHeader
        eyebrow="The discovery desk"
        title="Find your next"
        accent="read."
        subtitle="Follow a curiosity. See where it takes you."
        newestFirst={newestFirst}
        onToggleSort={() => setNewestFirst((v) => !v)}
      />

      {/* Search stories by title, content, author, or topic */}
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

      {/* Filter posts by content type and category */}
      <div className="filters" role="group" aria-label="Filters">
        {KINDS.map((item) => (
          <button key={item.value} type="button" className={`filter${kind === item.value ? " is-on" : ""}`} onClick={() => setKind(item.value)} aria-pressed={kind === item.value}>
            {item.label}
          </button>
        ))}

        <span className="filters__divider" aria-hidden="true" />

        {CATEGORIES.map((name) => (
          <button key={name} type="button" className={`filter${category === name ? " is-on" : ""}`} onClick={() => setCategory(category === name ? "" : name)} aria-pressed={category === name}>
            {name}
          </button>
        ))}
      </div>

      {/* Display the filtered result count */}
      <div className="section-head">
        <h2>Explore stories</h2>
        <span>{results.length === 1 ? "1 result" : `${results.length} results`}</span>
      </div>

      {/* Render matching posts or the appropriate empty state */}
      <StoryFeed
        posts={results}
        loading={loading}
        error={error}
        empty={
          query || kind !== "all" || category
            ? { title: "Nothing matches that.", text: "Try a different word, filter, or an author's name." }
            : { title: "No stories yet.", text: "Stories will appear here as people publish them.", to: "/newstory", action: "Write a story" }
        }
      />
    </AppShell>
  );
}