from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone


class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    isbn = models.CharField(max_length=20, unique=True)
    category = models.CharField(max_length=80, blank=True)
    total_copies = models.PositiveIntegerField(default=1)
    available_copies = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return f"{self.title} by {self.author}"


class Member(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    membership_id = models.CharField(max_length=30, unique=True)
    joined_on = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.membership_id})"


class IssueRecord(models.Model):
    """One book issued to one member (a library transaction)."""

    STATUS_CHOICES = [("issued", "Issued"), ("returned", "Returned")]

    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="issues")
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name="issues")
    issue_date = models.DateField(default=timezone.localdate)
    due_date = models.DateField(blank=True, null=True)
    return_date = models.DateField(blank=True, null=True)
    fine = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="issued")

    class Meta:
        ordering = ["-issue_date", "-id"]

    def save(self, *args, **kwargs):
        if not self.due_date:
            self.due_date = self.issue_date + timedelta(days=settings.LOAN_DAYS)
        super().save(*args, **kwargs)

    @property
    def is_overdue(self):
        return self.status == "issued" and self.due_date and timezone.localdate() > self.due_date

    @property
    def overdue_days(self):
        end = self.return_date or timezone.localdate()
        return max(0, (end - self.due_date).days) if self.due_date else 0

    def calculate_fine(self):
        return self.overdue_days * settings.FINE_PER_DAY

    def __str__(self):
        return f"{self.book.title} -> {self.member.name} ({self.status})"
