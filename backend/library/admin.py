from django.contrib import admin

from .models import Book, IssueRecord, Member


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "isbn", "category", "total_copies", "available_copies"]
    search_fields = ["title", "author", "isbn"]


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ["name", "membership_id", "email", "phone", "joined_on"]
    search_fields = ["name", "membership_id", "email"]


@admin.register(IssueRecord)
class IssueRecordAdmin(admin.ModelAdmin):
    list_display = ["book", "member", "issue_date", "due_date", "return_date", "fine", "status"]
    list_filter = ["status"]
