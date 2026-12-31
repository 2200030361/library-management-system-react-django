# 📚 Library Management System

A full-stack library management application built with **React.js (Vite)** on the
frontend, **Python + Django REST Framework** on the backend, and a **SQL database**
(SQLite by default; MySQL/PostgreSQL supported via environment variables).

It replaces manual, error-prone library registers with real-time tracking of books,
members, issued/returned copies, due dates, overdue fines, and dashboard statistics.

**Author:** Lakkamraju Sai Sohith Varma

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React.js (Vite), custom CSS design system (no UI library) |
| Backend  | Python, Django, Django REST Framework |
| Database | SQL — SQLite (default), MySQL / PostgreSQL (optional) |
| API      | REST (JSON), CORS enabled for the React dev server |

## Features

- **Professional admin UI** — dark sidebar + topbar layout, stat cards with icons,
  status badges, availability meters, search/filter toolbars, and proper
  loading (skeleton), empty, success and error states on every page.
  Fully responsive (sidebar collapses on small screens).
- **Dashboard** — total books/copies, available copies, members, issued, overdue,
  fine collected, recent issue/return activity, and a shelf-availability panel
- **Books** — add / edit / delete, search by title, author, ISBN or category,
  plus category and availability filters
- **Members** — register / delete / search, avatar initials, books-held badge (x / 3)
- **Issue book** — checks copy availability, per-member limit (3 books), and duplicate issue; decrements available copies
- **Return book** — increments available copies and calculates overdue fine (₹10/day, 14-day loan); recent returns with fines are listed
- **Overdue page** — summary cards (overdue count, fine accrued, longest delay),
  every late book with days overdue and fine so far, and one-click "Return & collect"
- **Django Admin** — manage all data at `/admin/`
- **Sample data** — one command seeds 6 books + 3 members

## Project Structure

```
library-management-system/
├── backend/                 # Django + DRF
│   ├── config/              # settings, root urls, wsgi
│   ├── library/             # models, serializers, views, urls, admin, tests
│   │   └── management/commands/seed_data.py
│   ├── manage.py
│   └── requirements.txt
├── frontend/                # React + Vite
│   ├── src/
│   │   ├── api.js           # API service layer (all backend calls)
│   │   ├── App.jsx          # sidebar + topbar shell, hash navigation (#books, #overdue, …)
│   │   ├── components/ui.jsx# shared icons, badges, avatars, empty/loading states
│   │   ├── styles.css       # design system (tokens, layout, tables, forms)
│   │   └── pages/           # Dashboard, Books, Members, IssueReturn, Overdue
│   └── package.json
├── .gitignore
└── README.md
```

## How to Run

### 1. Backend (terminal 1)

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate   |   macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data        # optional sample books/members
python manage.py runserver        # http://localhost:8000
```

Optional: `python manage.py createsuperuser` then open http://localhost:8000/admin/

### 2. Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev                       # http://localhost:5173
```

Open http://localhost:5173 in the browser. The React app talks to the Django API
at `http://localhost:8000/api` (override with a `VITE_API_URL` env var if needed).

### Using MySQL / PostgreSQL instead of SQLite

```bash
pip install mysqlclient           # or: pip install psycopg2-binary
DB_ENGINE=mysql DB_NAME=library_db DB_USER=root DB_PASSWORD=yourpassword \
  python manage.py migrate
DB_ENGINE=mysql DB_NAME=library_db DB_USER=root DB_PASSWORD=yourpassword \
  python manage.py runserver
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/` | Library statistics |
| GET / POST | `/api/books/` | List (supports `?search=`) / add book |
| GET / PUT / DELETE | `/api/books/{id}/` | Book detail / update / delete |
| GET / POST | `/api/members/` | List (supports `?search=`) / add member |
| GET / PUT / DELETE | `/api/members/{id}/` | Member detail / update / delete |
| GET | `/api/issues/` | Issue records (supports `?status=issued`) |
| POST | `/api/issues/issue/` | Issue a book `{book_id, member_id}` |
| POST | `/api/issues/{id}/return_book/` | Return a book, calculates fine |
| GET | `/api/issues/overdue/` | Overdue books list |

## Screenshots

The professional interface includes: Dashboard, Books, Members, Issue / Return and Overdue screens with stat cards, searchable tables, status badges and filters.

## Testing

```bash
cd backend
python manage.py test
```

Backend tests (5/5 passing) cover book creation/search, issue/return copy
counts, the no-copies failure case, overdue fine calculation (₹10/day), and
dashboard statistics. The frontend production build is verified with
`npm run build` in `frontend/`.

## Interview Explanation Points

- **Architecture:** React SPA → REST API (Django REST Framework) → SQL database via
  Django ORM. The frontend never touches the database directly; all business rules
  live in the backend views, so the same API can serve a mobile app later.
- **Models & relationships:** `Book` and `Member` are independent tables;
  `IssueRecord` links them with two foreign keys and stores issue/due/return dates,
  fine, and status — a classic many-to-many-through table.
- **Issue logic:** inside `transaction.atomic()` the book row is locked with
  `select_for_update()`, availability / member-limit / duplicate checks run, then the
  record is created and `available_copies` is decremented — so two simultaneous
  requests can never issue the last copy twice.
- **Return & fine logic:** return date is stamped, overdue days =
  `max(0, return_date - due_date)`, fine = overdue days × ₹10, status flips to
  `returned`, and the copy count is incremented (capped at `total_copies`).
- **Search:** Django ORM `Q` objects with `icontains` across title/author/ISBN/category.
- **Validation:** serializer-level check that `available_copies <= total_copies`,
  unique ISBN / email / membership ID at the database level.
- **Testing:** `python manage.py test` covers book create/search, issue/return copy
  counts, no-copies failure, overdue fine calculation, and dashboard stats.
- **Future scope:** login/authentication with roles (admin/member), email reminders
  for due dates, barcode scanning, and deployment (Render/Railway + Vercel).

---

Built by **Lakkamraju Sai Sohith Varma**.
