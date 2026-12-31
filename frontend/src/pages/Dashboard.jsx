import { useEffect, useState } from "react";
import { api } from "../api.js";
import {
  Alert, Badge, BookCover, EmptyState, LoadingRows, StatCard, fmtDate, fmtMoney,
} from "../components/ui.jsx";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.dashboard(), api.getIssues()])
      .then(([s, issues]) => { setStats(s); setRecent(issues.slice(0, 6)); })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <Alert>
        Could not load the dashboard: {error}. Check that the Django backend is
        running on port 8000 (<code>python manage.py runserver</code>), then refresh.
      </Alert>
    );
  }
  if (!stats) return <div className="panel"><LoadingRows label="Loading dashboard…" /></div>;

  const issuedCopies = stats.total_copies - stats.available_copies;
  const availPct = stats.total_copies
    ? Math.round((stats.available_copies / stats.total_copies) * 100) : 0;

  return (
    <section>
      <div className="page-head">
        <div>
          <h2>Welcome back 👋</h2>
          <p>Here is what is happening in your library today.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard icon="books" tone="indigo" value={stats.total_books}
          label="Total Books" note={`${stats.total_copies} copies in catalogue`} />
        <StatCard icon="check" tone="green" value={stats.available_copies}
          label="Available Copies" note={`${availPct}% of all copies on shelf`} />
        <StatCard icon="users" tone="blue" value={stats.total_members}
          label="Total Members" note="Registered readers" />
        <StatCard icon="swap" tone="amber" value={stats.books_issued}
          label="Currently Issued" note="Books out with members" />
        <StatCard icon="clock" tone="red" value={stats.overdue}
          label="Overdue" note="Past their due date" />
        <StatCard icon="wallet" tone="teal" value={fmtMoney(stats.total_fine_collected)}
          label="Fine Collected" note={`${stats.books_returned} books returned so far`} />
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>Recent activity</h3>
            <span className="hint">Latest issue &amp; return transactions</span>
          </div>
          {recent.length === 0 ? (
            <EmptyState icon="swap" title="No transactions yet"
              hint="Issue your first book from the Issue / Return page and it will show up here." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Book</th><th>Member</th><th>Due date</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recent.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <div className="book-cell">
                          <BookCover title={i.book_title} />
                          <div>
                            <div className="cell-main">{i.book_title}</div>
                            <div className="cell-sub">Issued {fmtDate(i.issue_date)}</div>
                          </div>
                        </div>
                      </td>
                      <td>{i.member_name}</td>
                      <td className="mono">{fmtDate(i.due_date)}</td>
                      <td>
                        {i.status === "returned" ? (
                          <Badge tone="green" dot>Returned{Number(i.fine) > 0 ? ` · ${fmtMoney(i.fine)} fine` : ""}</Badge>
                        ) : i.is_overdue ? (
                          <Badge tone="red" dot>Overdue {i.overdue_days}d</Badge>
                        ) : (
                          <Badge tone="amber" dot>Issued</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head"><h3>Shelf availability</h3></div>
          <div className="capacity">
            <div className="capacity-big">
              {stats.available_copies}<span> / {stats.total_copies} copies available</span>
            </div>
            <div className="meter">
              <div style={{ width: `${availPct}%` }} className={availPct < 25 ? "low" : ""} />
            </div>
            <div className="legend">
              <div><span className="swatch" style={{ background: "#22c55e" }} /> On the shelf <b>{stats.available_copies}</b></div>
              <div><span className="swatch" style={{ background: "#f59e0b" }} /> Out with members <b>{issuedCopies}</b></div>
              <div><span className="swatch" style={{ background: "#ef4444" }} /> Overdue <b>{stats.overdue}</b></div>
              <div><span className="swatch" style={{ background: "#6366f1" }} /> Total titles <b>{stats.total_books}</b></div>
            </div>
            <div className="form-note">
              Loan period is <b>14 days</b>. Overdue fine is <b>₹10 per day</b>,
              calculated automatically when a book is returned.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
