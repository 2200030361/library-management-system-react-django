import { useEffect, useState } from "react";
import Dashboard from "./pages/Dashboard.jsx";
import Books from "./pages/Books.jsx";
import Members from "./pages/Members.jsx";
import IssueReturn from "./pages/IssueReturn.jsx";
import Overdue from "./pages/Overdue.jsx";
import { Avatar, Icon } from "./components/ui.jsx";

const PAGES = [
  { key: "dashboard", label: "Dashboard", icon: "dashboard", component: Dashboard,
    sub: "Library overview at a glance" },
  { key: "books", label: "Books", icon: "books", component: Books,
    sub: "Catalogue, copies and availability" },
  { key: "members", label: "Members", icon: "users", component: Members,
    sub: "Registered library members" },
  { key: "issue", label: "Issue / Return", icon: "swap", component: IssueReturn,
    sub: "Circulation desk — issue and return books" },
  { key: "overdue", label: "Overdue", icon: "clock", component: Overdue,
    sub: "Late books and fines due" },
];

const pageFromHash = () => {
  const key = window.location.hash.replace("#", "");
  return PAGES.some((p) => p.key === key) ? key : "dashboard";
};

export default function App() {
  const [tab, setTab] = useState(pageFromHash);
  const page = PAGES.find((p) => p.key === tab) || PAGES[0];
  const Active = page.component;

  useEffect(() => {
    const onHash = () => setTab(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = (key) => {
    window.location.hash = key;
    setTab(key);
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Icon name="books" size={22} /></div>
          <div>
            <div className="brand-name">Library Management</div>
            <div className="brand-sub">Admin Console</div>
          </div>
        </div>

        <nav className="nav" aria-label="Main">
          <div className="nav-label">Menu</div>
          {PAGES.map((p) => (
            <button key={p.key}
              className={`nav-item ${tab === p.key ? "active" : ""}`}
              onClick={() => go(p.key)}>
              <Icon name={p.icon} size={19} />
              {p.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="rule-card">
            <strong>Circulation rules</strong>
            14-day loan · max 3 books per member · fine ₹10 per overdue day.
          </div>
          <div className="tech-line">React.js · Django REST · SQL</div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <div className="topbar-title">{page.label}</div>
            <div className="topbar-sub">{page.sub}</div>
          </div>
          <div className="topbar-right">
            <span className="api-pill"><span className="dot" /> API connected</span>
            <div className="admin-chip">
              <Avatar name="Library Admin" />
              <div className="who"><b>Library Admin</b><span>Librarian</span></div>
            </div>
          </div>
        </header>

        <main className="content">
          <Active />
        </main>
      </div>
    </div>
  );
}
