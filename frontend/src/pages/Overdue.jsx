import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import {
  Alert, Avatar, Badge, BookCover, EmptyState, Icon, LoadingRows, StatCard, fmtDate, fmtMoney,
} from "../components/ui.jsx";

export default function Overdue() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.getOverdue()
      .then((data) => { setRows(data); setError(""); })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const returnBook = async (record) => {
    setBusy(true);
    try {
      const rec = await api.returnBook(record.id);
      setMessage(`Returned "${rec.book_title}" — fine of ${fmtMoney(rec.fine)} collected from ${rec.member_name}.`);
      setError("");
      load();
    } catch (e) { setError(e.message); setMessage(""); }
    finally { setBusy(false); }
  };

  const totalFine = (rows || []).reduce((sum, i) => sum + i.overdue_days * 10, 0);
  const maxDays = (rows || []).reduce((max, i) => Math.max(max, i.overdue_days), 0);

  return (
    <section>
      <div className="page-head">
        <div>
          <h2>Overdue books</h2>
          <p>Books past their 14-day due date. Fine accrues at ₹10 per day until returned.</p>
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert tone="success">{message}</Alert>

      {rows && rows.length > 0 && (
        <div className="summary-strip">
          <StatCard icon="clock" tone="red" value={rows.length}
            label="Overdue Books" note="Need follow-up with members" />
          <StatCard icon="wallet" tone="amber" value={fmtMoney(totalFine)}
            label="Fine Accrued So Far" note="Collected when books are returned" />
          <StatCard icon="alert" tone="violet" value={`${maxDays} days`}
            label="Longest Overdue" note="Most delayed return" />
        </div>
      )}

      <div className="panel">
        <div className="panel-head">
          <h3>Late returns</h3>
          {rows && <span className="hint">{rows.length} book{rows.length === 1 ? "" : "s"} overdue</span>}
        </div>

        {!rows && !error ? <LoadingRows label="Checking for overdue books…" /> :
         rows && rows.length === 0 ? (
          <EmptyState icon="check" title="No overdue books 🎉"
            hint="Every issued book is still within its loan period. Fines will appear here automatically if a book runs late." />
        ) : rows ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Book</th><th>Member</th><th>Issued</th><th>Due date</th>
                  <th>Days overdue</th><th className="num">Fine so far</th><th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <div className="book-cell">
                        <BookCover title={i.book_title} />
                        <span className="cell-main">{i.book_title}</span>
                      </div>
                    </td>
                    <td>
                      <div className="member-cell">
                        <Avatar name={i.member_name} />
                        <span>{i.member_name}</span>
                      </div>
                    </td>
                    <td className="mono">{fmtDate(i.issue_date)}</td>
                    <td className="mono">{fmtDate(i.due_date)}</td>
                    <td><Badge tone="red" dot>{i.overdue_days} day{i.overdue_days === 1 ? "" : "s"} late</Badge></td>
                    <td className="num cell-main">{fmtMoney(i.overdue_days * 10)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn success sm" disabled={busy} onClick={() => returnBook(i)}>
                          <Icon name="undo" size={15} /> Return &amp; collect
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}
