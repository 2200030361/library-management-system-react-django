"""Load sample books/members:  python manage.py seed_data"""
from django.core.management.base import BaseCommand

from library.models import Book, Member

BOOKS = [
    ("Python Crash Course", "Eric Matthes", "9781593279288", "Programming", 5),
    ("Clean Code", "Robert C. Martin", "9780132350884", "Programming", 3),
    ("Head First Java", "Kathy Sierra", "9780596009205", "Programming", 4),
    ("Atomic Habits", "James Clear", "9780735211292", "Self Help", 6),
    ("The Alchemist", "Paulo Coelho", "9780062315007", "Fiction", 4),
    ("Data Structures Using C", "Reema Thareja", "9780198099307", "Programming", 3),
]
MEMBERS = [
    ("Sai Sohith Varma", "sai@example.com", "9999999991", "MEM001"),
    ("Priya Sharma", "priya@example.com", "9999999992", "MEM002"),
    ("Ravi Kumar", "ravi@example.com", "9999999993", "MEM003"),
]


class Command(BaseCommand):
    help = "Insert sample books and members (safe to run multiple times)."

    def handle(self, *args, **options):
        for title, author, isbn, category, copies in BOOKS:
            Book.objects.get_or_create(isbn=isbn, defaults={
                "title": title, "author": author, "category": category,
                "total_copies": copies, "available_copies": copies})
        for name, email, phone, mid in MEMBERS:
            Member.objects.get_or_create(membership_id=mid, defaults={
                "name": name, "email": email, "phone": phone})
        self.stdout.write(self.style.SUCCESS(
            f"Seeded {Book.objects.count()} books, {Member.objects.count()} members."))
