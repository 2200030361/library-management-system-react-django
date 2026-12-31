// Shared UI primitives: inline SVG icons, badges, avatars,
// empty / loading / error states, and small formatting helpers.
// No icon library dependency — keeps the bundle small.

const PATHS = {
  dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  book: "M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5z M5 3v18 M9 7h6",
  books: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 0 4 5.5z M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  swap: "M17 3l4 4-4 4 M21 7H8 M7 21l-4-4 4-4 M3 17h13",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2",
  alert: "M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01",
  check: "M22 11.1V12a10 10 0 1 1-5.9-9.1 M22 4L12 14l-3-3",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
  plus: "M12 5v14 M5 12h14",
  edit: "M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z",
  trash: "M3 6h18 M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2 M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6",
  wallet: "M21 12V7H5a2 2 0 0 1 0-4h14v4 M3 5v14a2 2 0 0 0 2 2h16v-5 M18 12a2 2 0 0 0 0 4h4v-4z",
  layers: "M12 2l9 5-9 5-9-5z M3 12l9 5 9-5 M3 17l9 5 9-5",
  undo: "M3 12a9 9 0 1 0 2.6-6.4L3 8 M3 3v5h5",
  calendar: "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M16 2v4 M8 2v4 M3 10h18",
  x: "M18 6L6 18 M6 6l12 12",
};

export function Icon({ name, size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] || PATHS.book} />
    </svg>
  );
}

export function Badge({ tone = "gray", dot = false, children }) {
  return (
    <span className={`badge ${tone}`}>
      {dot && <span className="dot" />}
      {children}
    </span>
  );
}

const PALETTE = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#0f766e", "#b45309"];
const colorFor = (text = "") =>
  PALETTE[[...text].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTE.length];

export function BookCover({ title = "?" }) {
  return (
    <div className="book-cover" style={{ background: `linear-gradient(150deg, ${colorFor(title)}, ${colorFor(title + "x")})` }}>
      {title.trim()[0]?.toUpperCase() || "?"}
    </div>
  );
}

export function Avatar({ name = "?" }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return <div className="avatar" style={{ background: colorFor(name) }}>{initials || "?"}</div>;
}

export function Alert({ tone = "error", children }) {
  if (!children) return null;
  return (
    <div className={`alert ${tone}`} role="alert">
      <Icon name={tone === "success" ? "check" : "alert"} size={18} />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ icon = "book", title, hint }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={26} /></div>
      <h4>{title}</h4>
      {hint && <p>{hint}</p>}
    </div>
  );
}

export function LoadingRows({ label = "Loading…" }) {
  return (
    <div>
      <div className="loading-line"><span className="spinner" /> {label}</div>
      <div className="skeleton" aria-hidden="true">
        {[0, 1, 2].map((i) => <div className="skeleton-row" key={i} />)}
      </div>
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search-box">
      <Icon name="search" size={17} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function StatCard({ icon, tone, value, label, note }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon name={icon} size={20} /></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {note && <div className="stat-note">{note}</div>}
      </div>
    </div>
  );
}

/** "2026-12-31" -> "31 Dec 2026" (falls back to the raw value). */
export function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Money as whole rupees when possible: "50.00" -> "₹50". */
export function fmtMoney(value) {
  const n = Number(value) || 0;
  return `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
}

export const CATEGORY_TONES = {
  Programming: "violet", Fiction: "amber", "Self Help": "teal",
  Science: "blue", History: "amber", Biography: "green",
};
