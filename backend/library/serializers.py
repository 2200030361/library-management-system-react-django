from rest_framework import serializers

from .models import Book, IssueRecord, Member


class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = "__all__"
        read_only_fields = ["id", "created_at"]

    def validate(self, attrs):
        total = attrs.get("total_copies", getattr(self.instance, "total_copies", 1))
        available = attrs.get("available_copies", getattr(self.instance, "available_copies", total))
        if available > total:
            raise serializers.ValidationError("available_copies cannot exceed total_copies.")
        return attrs


class MemberSerializer(serializers.ModelSerializer):
    active_issues = serializers.SerializerMethodField()

    class Meta:
        model = Member
        fields = "__all__"
        read_only_fields = ["id", "joined_on"]

    def get_active_issues(self, obj):
        return obj.issues.filter(status="issued").count()


class IssueRecordSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source="book.title", read_only=True)
    member_name = serializers.CharField(source="member.name", read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    overdue_days = serializers.IntegerField(read_only=True)

    class Meta:
        model = IssueRecord
        fields = "__all__"
        read_only_fields = ["id", "due_date", "return_date", "fine", "status"]
