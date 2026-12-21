import { Bookmark, Eye, FileText, Heart, MessageCircle, TrendingUp, Users, Zap } from "lucide-react";
import { useState } from "react";
import { useApi } from "../hooks/useApi";
import { adminApi } from "../lib/api";
import { BarList, LineChart } from "./Charts";

// Format numbers using commas for better readability
const fmt = (n) => (n ?? 0).toLocaleString("en-US");

// Display a dashboard metric with its icon, value, and optional description
function Kpi({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="kpi">
      <span className={`kpi__icon kpi__icon--${tone}`}>
        <Icon size={18} aria-hidden="true" />
      </span>
      <div>
        <p className="kpi__label">{label}</p>
        <p className="kpi__value">{value}</p>
        {note && <p className="kpi__note">{note}</p>}
      </div>
    </div>
  );
}

// Available metrics for ranking articles in the dashboard
const SORTS = [
  { value: "views", label: "Views" },
  { value: "likesCount", label: "Likes" },
  { value: "commentsCount", label: "Comments" },
  { value: "savesCount", label: "Saves" },
];

export default function AdminOverview() {
  const [days, setDays] = useState(30);
  const [sortBy, setSortBy] = useState("views");

  // Fetch overall dashboard statistics
  const overview = useApi(() => adminApi.overview(), []);

  // Fetch analytics whenever the date range or ranking metric changes
  const analytics = useApi(() => adminApi.analytics(days, sortBy), [days, sortBy]);

  // Extract summary statistics and analytics data for display
  const totals = overview.data?.totals;
  const week = overview.data?.last7Days;
  const a = analytics.data;

  return (
    <div className="admin__content">
      <p className="admin__eyebrow">Admin dashboard</p>
      <h1 className="admin__title">Overview</h1>
      <p className="admin__sub">How Blogo is doing: readers, writing and engagement.</p>

      {/* Display errors returned while fetching dashboard statistics */}
      {overview.error && <p className="notice notice--error">{overview.error}</p>}

      {/* Display key platform statistics and engagement metrics */}
      <div className="kpis">
        <Kpi icon={Users} tone="blue" label="Readers" value={fmt(totals?.users)} note={week && `+${week.users} this week`} />
        <Kpi icon={FileText} tone="purple" label="Articles" value={fmt(totals?.articles)} note={week && `+${week.posts} new posts this week`} />
        <Kpi icon={Zap} tone="amber" label="Pulses" value={fmt(totals?.pulses)} />
        <Kpi icon={Eye} tone="green" label="Article views" value={fmt(totals?.views)} />
        <Kpi icon={Heart} tone="pink" label="Likes" value={fmt(totals?.likes)} />
        <Kpi icon={MessageCircle} tone="blue" label="Comments" value={fmt(totals?.comments)} note={week && `+${week.comments} this week`} />
        <Kpi icon={Bookmark} tone="purple" label="Saves" value={fmt(totals?.saves)} note={week && `+${week.saves} this week`} />
        <Kpi icon={TrendingUp} tone="green" label="Engagement rate" value={totals ? `${(totals.engagementRate * 100).toFixed(1)}%` : "—"} note="(likes + comments + saves) / views" />
      </div>

      {/* Allow administrators to select the analytics date range */}
      <div className="admin__toolbar">
        <h2>Activity</h2>
        <div className="seg" role="group" aria-label="Date range">
          {[7, 30, 90].map((n) => (
            <button key={n} type="button" className={days === n ? "is-on" : ""} onClick={() => setDays(n)} aria-pressed={days === n}>
              {n} days
            </button>
          ))}
        </div>
      </div>

      {/* Display errors returned while fetching analytics data */}
      {analytics.error && <p className="notice notice--error">{analytics.error}</p>}

      <div className="admin__grid">
        <section className="panel">
          <h3>Publishing</h3>
          <p className="panel__sub">Articles and Pulses published per day</p>
          {a ? (
            <LineChart
              data={a.series}
              series={[
                { key: "articles", label: "Articles", color: "#2563eb" },
                { key: "pulses", label: "Pulses", color: "#d97706" },
              ]}
            />
          ) : (
            <div className="panel__loading">Loading…</div>
          )}
        </section>

        <section className="panel">
          <h3>Community</h3>
          <p className="panel__sub">New readers and comments per day</p>
          {a ? (
            <LineChart
              data={a.series}
              series={[
                { key: "users", label: "New readers", color: "#6d4fc2" },
                { key: "comments", label: "Comments", color: "#16a34a" },
              ]}
            />
          ) : (
            <div className="panel__loading">Loading…</div>
          )}
        </section>
      </div>

      <section className="panel panel--wide">
        {/* Provide article ranking controls and display the selected metric */}
        <div className="admin__toolbar admin__toolbar--tight">
          <div>
            <h3>Top articles</h3>
            <p className="panel__sub">Article analytics, ranked by the metric you choose</p>
          </div>
          <div className="seg" role="group" aria-label="Rank by">
            {SORTS.map((s) => (
              <button key={s.value} type="button" className={sortBy === s.value ? "is-on" : ""} onClick={() => setSortBy(s.value)} aria-pressed={sortBy === s.value}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Display article performance metrics in a sortable ranking table */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Author</th>
                <th className="num">Views</th>
                <th className="num">Likes</th>
                <th className="num">Comments</th>
                <th className="num">Saves</th>
                <th className="num">Engagement</th>
              </tr>
            </thead>
            <tbody>
              {a?.topArticles.map((post) => (
                <tr key={post._id}>
                  <td>
                    <strong>{post.title || post.preview || "Untitled"}</strong>
                    <span className="table__sub">{post.category}</span>
                  </td>
                  <td>@{post.authorName}</td>
                  <td className="num">{fmt(post.views)}</td>
                  <td className="num">{fmt(post.likesCount)}</td>
                  <td className="num">{fmt(post.commentsCount)}</td>
                  <td className="num">{fmt(post.savesCount)}</td>
                  <td className="num">{(post.engagementRate * 100).toFixed(1)}%</td>
                </tr>
              ))}

              {/* Display an empty state when no articles match the selected ranking */}
              {a && a.topArticles.length === 0 && (
                <tr>
                  <td colSpan={7} className="table__empty">
                    No articles yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="admin__grid">
        {/* Compare publishing activity across different categories */}
        <section className="panel">
          <h3>Categories</h3>
          <p className="panel__sub">Posts per category</p>
          <BarList items={(a?.categories || []).map((c) => ({ label: c.name, value: c.count, note: `${c.count} posts · ${c.likes} likes` }))} />
        </section>

        {/* Highlight authors based on their received likes */}
        <section className="panel">
          <h3>Top authors</h3>
          <p className="panel__sub">By likes received</p>
          <BarList color="#6d4fc2" items={(a?.topAuthors || []).map((u) => ({ label: `@${u.username}`, value: u.likes, note: `${u.likes} likes · ${u.posts} posts` }))} />
        </section>
      </div>
    </div>
  );
}