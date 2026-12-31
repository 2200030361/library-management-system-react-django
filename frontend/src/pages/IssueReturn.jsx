import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import {
  Alert, Avatar, Badge, BookCover, EmptyState, Icon, LoadingRows, fmtDate, fmtMoney,
} from "../components/ui.jsx";

export default function IssueReturn() {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [issues, setIssues] = useState([]);       // currently issued
  const [history, setHistory] = useState([]);     // recently returned
  const [bookId, setBookId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [b, m, current, all] = await Promise.all([
        api.getBooks(), api.getMembers(), api.getIssues("issued"), api.getIssues(),
      ]);
      setBooks(b); setMembers(m); setIssues(current);
      setHistory(all.filter((i) => i.status === "returned").slice(0, 5));
      setError("");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const issue = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const rec = await api.issueBook(+bookId, +memberId);
      setMessage(`Issued "${rec.book_title}" to ${rec.member_name}. Due back by ${fmtDate(rec.due_date)}.`);
      setError(""); setBookId(""); setMemberId("");
      load();
    } catch (err) { setError(err.message); setMessage(""); }
    finally { setBusy(false); }
  };

  const returnBook = async (record) => {
    setBusy(true);
    try {
      const rec = await api.returnBook(record.id);
      setMessage(Number(rec.fine) > 0
        ? `Returned "${rec.book_title}" — overdue fine ${fmtMoney(rec.fine)} collected.`
        : `Returned "${rec.book_title}" on time. No fine.`);
      setError("");
      load();
    } catch (err) { setError(err.message); setMessage(""); }
    finally { setBusy(false); }
  };

  const selectedBook = books.find((b) => b.id === +bookId);
  const selectedMember = members.find((m) => m.id === +memberId);
  const overdueCount = issues.filter((i) => i.is_overdue).length;

  return (
    <section>
      <div className="page-head">
        <div>
          <h2>Circulation desk</h2>
          <p>{issues.length} book{issues.length === 1 ? "" : "s"} currently out
            {overdueCount > 0 && <> · <b style={{ color: "var(--red)" }}>{overdueCount} overdue</b></>}.</p>
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert tone="success">{message}</Alert>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><h3>Issue a book</h3></div>
          <form className="panel-body" onSubmit={issue}>
            <div className="form-grid">
              <div className="field full"><label>Book *</label>
                <select required value={bookId} onChange={(e) => setBookId(e.target.value)}>
                  <option value="">Select a book…</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id} disabled={b.available_copies < 1}>
                      {b.title} — {b.available_copies} of {b.total_copies} available
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full"><label>Member *</label>
                <select required value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                  <option value="">Select a member…</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id} disabled={m.active_issues >= 3}>
                      {m.name} ({m.membership_id}) — {m.active_issues}/3 books held
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedBook && selectedMember && (
              <div className="form-note">
                <b>{selectedMember.name}</b> will borrow <b>"{selectedBook.title}"</b> for
                14 days. A fine of <b>₹10/day</b> applies after the due date.
              </div>
            )}

            <div className="form-actions">
              <button className="btn block" type="submit" disabled={busy || !bookId || !memberId}>
                <Icon name="swap" size={17} /> {busy ? "Working…" : "Issue Book"}
              </button>
            </div>
            <div className="form-note">
              The system checks copy availability, the 3-book member limit, and
              duplicate issues before confirming.
            </div>
          </form>
        </div>

        <div>
          <div className="panel">
            <div className="panel-head">
              <h3>Currently issued</h3>
              <span className="hint">Return a book to calculate its fine automatically.</span>
            </div>
            {loading ? <LoadingRows label="Loading issued books…" /> :
             issues.length === 0 ? (
              <EmptyState icon="swap" title="Nothing issued right now"
                hint="Every copy is on the shelf. Issue a book using the form on the left." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Book</th><th>Member</th><th>Due date</th><th>Status</th><th className="num">Action</th></tr>
                  </thead>
                  <tbody>
                    {issues.map((i) => (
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
                        <td>
                          <div className="member-cell">
                            <Avatar name={i.member_name} />
                            <span>{i.member_name}</span>
                          </div>
                        </td>
                        <td className="mono">{fmtDate(i.due_date)}</td>
                        <td>{i.is_overdue
                          ? <Badge tone="red" dot>Overdue {i.overdue_days}d · {fmtMoney(i.overdue_days * 10)}</Badge>
                          : <Badge tone="amber" dot>Issued</Badge>}</td>
                        <td>
                          <div className="row-actions">
                            <button className="btn success sm" disabled={busy} onClick={() => returnBook(i)}>
                              <Icon name="undo" size={15} /> Return
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="panel">
              <div className="panel-head"><h3>Recently returned</h3></div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Book</th><th>Member</th><th>Returned</th><th className="num">Fine</th></tr>
                  </thead>
                  <tbody>
                    {history.map((i) => (
                      <tr key={i.id}>
                        <td className="cell-main">{i.book_title}</td>
                        <td>{i.member_name}</td>
                        <td className="mono">{fmtDate(i.return_date)}</td>
                        <td className="num">
                          {Number(i.fine) > 0
                            ? <Badge tone="red">{fmtMoney(i.fine)}</Badge>
                            : <Badge tone="green">No fine</Badge>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
