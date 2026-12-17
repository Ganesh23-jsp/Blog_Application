import RightRail from "./RightRail";
import Sidebar from "./Sidebar";

/* Sidebar + page. Pass rail to show "The Sunday note" column on the right. */
export default function AppShell({ rail = false, wide = false, children }) {
  return (
    <div className={`shell${rail ? " shell--rail" : ""}`}>
      <Sidebar />
      <main className={`page${wide ? " page--wide" : ""}`}>{children}</main>
      {rail && <RightRail />}
    </div>
  );
}
