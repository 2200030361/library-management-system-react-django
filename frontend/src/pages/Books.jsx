import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import {
  Alert, Badge, BookCover, CATEGORY_TONES, EmptyState, Icon, LoadingRows, SearchBox,
} from "../components/ui.jsx";

const EMPTY = { title: "", author: "", isbn: "", category: "", total_copies: 1, available_copies: 1 };

export default function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBooks(await api.getBooks(search));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const categories = useMemo(
    () => [...new Set(books.map((b) => b.category).filter(Boolean))].sort(), [books]);

  const visible = books.filter((b) =>
    (category === "all" || b.category === category) &&
    (availability === "all" ||
      (availability === "available" ? b.available_copies > 0 : b.available_copies === 0)));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, total_copies: +form.total_copies, available_copies: +form.available_copies };
      if (editingId) {
        await api.updateBook(editingId, payload);
        setMessage(`Updated "${payload.title}".`);
      } else {
        await api.createBook(payload);
        setMessage(`Added "${payload.title}" to the catalogue.`);
      }
      setForm(EMPTY); setEditingId(null); setShowForm(false); setError("");
      load();
    } catch (err) { setError(err.message); setMessage(""); }
    finally { setSaving(false); }
  };

  const edit = (book) => { setForm(book); setEditingId(book.id); setShowForm(true); };
  const cancel = () => { setForm(EMPTY); setEditingId(null); setShowForm(false); };
  const remove = async (book) => {
    if (!window.confirm(`Delete "${book.title}" from the catalogue?`)) return;
    try {
      await api.deleteBook(book.id);
      setMessage(`Deleted "${book.title}".`);
      load();
    } catch (e) { setError(e.message); }
  };

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <section>
      <div className="page-head">
        <div>
          <h2>Book catalogue</h2>
          <p>{books.length} title{books.length === 1 ? "" : "s"} · search, filter and manage copies.</p>
        </div>
        <div className="spacer" />
        <button className="btn" onClick={() => (showForm && !editingId ? cancel() : (cancel(), setShowForm(true)))}>
          <Icon name="plus" size={17} /> Add Book
        </button>
      </div>

      <Alert>{error}</Alert>
      <Alert tone="success">{message}</Alert>

      {showForm && (
        <div className="panel">
          <div className="panel-head">
            <h3>{editingId ? "Edit book" : "Add a new book"}</h3>
            <span className="hint">ISBN must be unique across the catalogue.</span>
          </div>
          <form className="panel-body" onSubmit={submit}>
            <div className="form-grid">
              <div className="field"><label>Title *</label>
                <input required placeholder="e.g. Python Crash Course" {...field("title")} /></div>
              <div className="field"><label>Author *</label>
                <input required placeholder="e.g. Eric Matthes" {...field("author")} /></div>
              <div className="field"><label>ISBN *</label>
                <input required placeholder="e.g. 9781593279288" {...field("isbn")} /></div>
              <div className="field"><label>Category</label>
                <input placeholder="e.g. Programming" {...field("category")} /></div>
              <div className="field"><label>Total copies</label>
                <input type="number" min="0" {...field("total_copies")} /></div>
              <div className="field"><label>Available copies</label>
                <input type="number" min="0" {...field("available_copies")} /></div>
            </div>
            <div className="form-actions">
              <button className="btn" type="submit" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Update Book" : "Add Book"}
              </button>
              <button className="btn secondary" type="button" onClick={cancel}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        <div className="panel-head">
          <div className="toolbar" style={{ flex: 1 }}>
            <SearchBox value={search} onChange={setSearch}
              placeholder="Search by title, author, ISBN or category…" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              <option value="all">All categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} aria-label="Filter by availability">
              <option value="all">Any availability</option>
              <option value="available">Available now</option>
              <option value="out">All copies out</option>
            </select>
          </div>
          <span className="hint">{visible.length} shown</span>
        </div>

        {loading ? <LoadingRows label="Loading books…" /> :
         visible.length === 0 ? (
          <EmptyState icon="books"
            title={search || category !== "all" ? "No books match your filters" : "No books in the catalogue yet"}
            hint={search ? `Nothing found for "${search}". Try a different title, author or ISBN.` :
              "Click Add Book to put your first title on the shelf."} />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Book</th><th>ISBN</th><th>Category</th>
                  <th>Availability</th><th>Status</th><th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((b) => {
                  const pct = b.total_copies ? (b.available_copies / b.total_copies) * 100 : 0;
                  return (
                    <tr key={b.id}>
                      <td>
                        <div className="book-cell">
                          <BookCover title={b.title} />
                          <div>
                            <div className="cell-main">{b.title}</div>
                            <div className="cell-sub">by {b.author}</div>
                          </div>
                        </div>
                      </td>
                      <td className="mono">{b.isbn}</td>
                      <td>{b.category
                        ? <Badge tone={CATEGORY_TONES[b.category] || "gray"}>{b.category}</Badge>
                        : <span className="cell-sub">—</span>}</td>
                      <td>
                        <div className="avail">
                          <div className="avail-text">{b.available_copies} <span>/ {b.total_copies} copies</span></div>
                          <div className="meter">
                            <div style={{ width: `${pct}%` }}
                              className={b.available_copies === 0 ? "none" : pct <= 34 ? "low" : ""} />
                          </div>
                        </div>
                      </td>
                      <td>{b.available_copies > 0
                        ? <Badge tone="green" dot>Available</Badge>
                        : <Badge tone="red" dot>All out</Badge>}</td>
                      <td>
                        <div className="row-actions">
                          <button className="btn ghost sm" onClick={() => edit(b)}>
                            <Icon name="edit" size={15} /> Edit
                          </button>
                          <button className="btn danger-ghost sm" onClick={() => remove(b)}>
                            <Icon name="trash" size={15} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
