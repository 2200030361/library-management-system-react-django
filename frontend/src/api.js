// API service layer — all calls go to the Django backend.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.detail || Object.values(data).flat().join(", ") || "Request failed";
    throw new Error(msg);
  }
  return data;
}

export const api = {
  dashboard: () => request("/dashboard/"),
  getBooks: (search = "") => request(`/books/${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  createBook: (book) => request("/books/", { method: "POST", body: JSON.stringify(book) }),
  updateBook: (id, book) => request(`/books/${id}/`, { method: "PUT", body: JSON.stringify(book) }),
  deleteBook: (id) => request(`/books/${id}/`, { method: "DELETE" }),
  getMembers: (search = "") => request(`/members/${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  createMember: (member) => request("/members/", { method: "POST", body: JSON.stringify(member) }),
  deleteMember: (id) => request(`/members/${id}/`, { method: "DELETE" }),
  getIssues: (status = "") => request(`/issues/${status ? `?status=${status}` : ""}`),
  issueBook: (book_id, member_id) =>
    request("/issues/issue/", { method: "POST", body: JSON.stringify({ book_id, member_id }) }),
  returnBook: (issueId) => request(`/issues/${issueId}/return_book/`, { method: "POST" }),
  getOverdue: () => request("/issues/overdue/"),
};
