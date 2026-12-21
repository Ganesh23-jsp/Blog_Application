import RightRail from "./RightRail";
import Sidebar from "./Sidebar";

export default function AppShell({ rail = false, wide = false, children }) {
  return (
    // Keep shared navigation and optional side content around each page
    <div className={`shell${rail ? " shell--rail" : ""}`}>
      <Sidebar />
      <main className={`page${wide ? " page--wide" : ""}`}>{children}</main>
      {rail && <RightRail />}
    </div>
  );
}
