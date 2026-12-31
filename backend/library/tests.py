from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Book, IssueRecord, Member


class LibraryAPITests(APITestCase):
    def setUp(self):
        self.book = Book.objects.create(
            title="Python Crash Course", author="Eric Matthes", isbn="9781593279288",
            category="Programming", total_copies=2, available_copies=2)
        self.member = Member.objects.create(
            name="Sai Sohith", email="sai@example.com", phone="9999999999",
            membership_id="MEM001")

    def test_create_and_search_book(self):
        res = self.client.post("/api/books/", {
            "title": "Clean Code", "author": "Robert Martin", "isbn": "9780132350884",
            "category": "Programming", "total_copies": 3, "available_copies": 3}, format="json")
        self.assertEqual(res.status_code, 201)
        res = self.client.get("/api/books/?search=clean")
        self.assertEqual(len(res.data), 1)

    def test_issue_decrements_and_return_increments(self):
        res = self.client.post("/api/issues/issue/",
                               {"book_id": self.book.id, "member_id": self.member.id}, format="json")
        self.assertEqual(res.status_code, 201)
        self.book.refresh_from_db()
        self.assertEqual(self.book.available_copies, 1)
        issue_id = res.data["id"]
        res = self.client.post(f"/api/issues/{issue_id}/return_book/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "returned")
        self.assertEqual(float(res.data["fine"]), 0)
        self.book.refresh_from_db()
        self.assertEqual(self.book.available_copies, 2)

    def test_issue_when_no_copies_fails(self):
        self.book.available_copies = 0
        self.book.save()
        res = self.client.post("/api/issues/issue/",
                               {"book_id": self.book.id, "member_id": self.member.id}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_overdue_fine_calculation(self):
        record = IssueRecord.objects.create(book=self.book, member=self.member)
        record.due_date = timezone.localdate() - timedelta(days=5)
        record.save()
        res = self.client.get("/api/issues/overdue/")
        self.assertEqual(len(res.data), 1)
        res = self.client.post(f"/api/issues/{record.id}/return_book/")
        self.assertEqual(float(res.data["fine"]), 50)  # 5 days x Rs.10

    def test_dashboard_stats(self):
        res = self.client.get("/api/dashboard/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["total_books"], 1)
        self.assertEqual(res.data["total_members"], 1)
