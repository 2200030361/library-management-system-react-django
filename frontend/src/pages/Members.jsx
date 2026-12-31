import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import {
  Alert, Avatar, Badge, EmptyState, Icon, LoadingRows, SearchBox, fmtDate,
} from "../components/ui.jsx";

const EMPTY = { name: "", email: "", phone: "", membership_id: "" };

export default function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setMembers(await api.getMembers(search));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createMember(form);
      setMessage(`Registered ${form.name} (${form.membership_id}).`);
      setForm(EMPTY); setError("");
      load();
    } catch (err) { setError(err.message); setMessage(""); }
    finally { setSaving(false); }
  };

  const remove = async (member) => {
    if (!window.confirm(`Remove member ${member.name}? Their issue history will also be deleted.`)) return;
    try {
      await api.deleteMember(member.id);
      setMessage(`Removed ${member.name}.`);
      load();
    } catch (e) { setError(e.message); }
  };

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  const holding = members.filter((m) => m.active_issues > 0).length;

  return (
    <section>
      <div className="page-head">
        <div>
          <h2>Members</h2>
          <p>{members.length} registered · {holding} currently holding books · limit 3 books each.</p>
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert tone="success">{message}</Alert>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h3>Register member</h3>
            <span className="hint">Email &amp; ID must be unique.</span>
          </div>
          <form className="panel-body" onSubmit={submit}>
            <div className="form-grid">
              <div className="field full"><label>Full name *</label>
                <input required placeholder="e.g. Priya Sharma" {...field("name")} /></div>
              <div className="field full"><label>Email *</label>
                <input required type="email" placeholder="e.g. priya@example.com" {...field("email")} /></div>
              <div className="field"><label>Phone *</label>
                <input required placeholder="e.g. 9999999992" {...field("phone")} /></div>
              <div className="field"><label>Membership ID *</label>
                <input required placeholder="e.g. MEM004" {...field("membership_id")} /></div>
            </div>
            <div className="form-actions">
              <button className="btn block" type="submit" disabled={saving}>
                <Icon name="plus" size={17} /> {saving ? "Registering…" : "Add Member"}
              </button>
            </div>
            <div className="form-note">
              Each member can hold up to <b>3 books</b> at a time for a
              <b> 14-day</b> loan period.
            </div>
          </form>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div className="toolbar" style={{ flex: 1 }}>
              <SearchBox value={search} onChange={setSearch}
                placeholder="Search by name, email or membership ID…" />
            </div>
            <span className="hint">{members.length} shown</span>
          </div>

          {loading ? <LoadingRows label="Loading members…" /> :
           members.length === 0 ? (
            <EmptyState icon="users"
              title={search ? "No members match your search" : "No members yet"}
              hint={search ? `Nothing found for "${search}".` :
                "Register your first member using the form on the left."} />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Member</th><th>Contact</th><th>Joined</th><th>Books held</th><th className="num">Actions</th></tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <div className="member-cell">
                          <Avatar name={m.name} />
                          <div>
                            <div className="cell-main">{m.name}</div>
                            <div className="cell-sub">{m.membership_id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{m.email}</div>
                        <div className="cell-sub mono">{m.phone}</div>
                      </td>
                      <td className="mono">{fmtDate(m.joined_on)}</td>
                      <td>
                        {m.active_issues > 0
                          ? <Badge tone={m.active_issues >= 3 ? "red" : "amber"} dot>
                              {m.active_issues} / 3 issued
                            </Badge>
                          : <Badge tone="gray">None</Badge>}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="btn danger-ghost sm" onClick={() => remove(m)}>
                            <Icon name="trash" size={15} /> Delete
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
      </div>
    </section>
  );
}
