from django.conf import settings
from django.db import transaction
from django.db.models import Q, Sum
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response

from .models import Book, IssueRecord, Member
from .serializers import BookSerializer, IssueRecordSerializer, MemberSerializer


class BookViewSet(viewsets.ModelViewSet):
    """CRUD + search: GET /api/books/?search=python"""
    serializer_class = BookSerializer

    def get_queryset(self):
        qs = Book.objects.all()
        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search) | Q(author__icontains=search)
                | Q(isbn__icontains=search) | Q(category__icontains=search)
            )
        return qs


class MemberViewSet(viewsets.ModelViewSet):
    serializer_class = MemberSerializer

    def get_queryset(self):
        qs = Member.objects.all()
        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search) | Q(email__icontains=search)
                | Q(membership_id__icontains=search)
            )
        return qs


class IssueRecordViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = IssueRecordSerializer
    queryset = IssueRecord.objects.select_related("book", "member").all()

    def get_queryset(self):
        qs = super().get_queryset()
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param)
        return qs

    @action(detail=False, methods=["post"])
    def issue(self, request):
        """POST /api/issues/issue/  {book_id, member_id}"""
        book_id, member_id = request.data.get("book_id"), request.data.get("member_id")
        if not book_id or not member_id:
            return Response({"detail": "book_id and member_id are required."},
                            status=status.HTTP_400_BAD_REQUEST)
        with transaction.atomic():
            # Lock the book row so two simultaneous issues can't oversell copies.
            book = Book.objects.select_for_update().filter(pk=book_id).first()
            member = Member.objects.filter(pk=member_id).first()
            if not book or not member:
                return Response({"detail": "Book or member not found."},
                                status=status.HTTP_404_NOT_FOUND)
            if book.available_copies < 1:
                return Response({"detail": "No copies available for this book."},
                                status=status.HTTP_400_BAD_REQUEST)
            if member.issues.filter(status="issued").count() >= settings.MAX_BOOKS_PER_MEMBER:
                return Response(
                    {"detail": f"Member already has {settings.MAX_BOOKS_PER_MEMBER} books issued."},
                    status=status.HTTP_400_BAD_REQUEST)
            if IssueRecord.objects.filter(book=book, member=member, status="issued").exists():
                return Response({"detail": "Member already has this book issued."},
                                status=status.HTTP_400_BAD_REQUEST)
            record = IssueRecord.objects.create(book=book, member=member)
            book.available_copies -= 1
            book.save(update_fields=["available_copies"])
        return Response(IssueRecordSerializer(record).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def return_book(self, request, pk=None):
        """POST /api/issues/{id}/return_book/"""
        with transaction.atomic():
            record = (IssueRecord.objects.select_for_update()
                      .select_related("book", "member").filter(pk=pk).first())
            if not record:
                return Response({"detail": "Issue record not found."},
                                status=status.HTTP_404_NOT_FOUND)
            if record.status == "returned":
                return Response({"detail": "Book already returned."},
                                status=status.HTTP_400_BAD_REQUEST)
            record.return_date = timezone.localdate()
            record.fine = record.calculate_fine()
            record.status = "returned"
            record.save()
            book = Book.objects.select_for_update().get(pk=record.book_id)
            book.available_copies = min(book.total_copies, book.available_copies + 1)
            book.save(update_fields=["available_copies"])
        return Response(IssueRecordSerializer(record).data)

    @action(detail=False, methods=["get"])
    def overdue(self, request):
        """GET /api/issues/overdue/"""
        qs = self.get_queryset().filter(status="issued", due_date__lt=timezone.localdate())
        return Response(IssueRecordSerializer(qs, many=True).data)


@api_view(["GET"])
def dashboard_stats(request):
    """GET /api/dashboard/"""
    today = timezone.localdate()
    return Response({
        "total_books": Book.objects.count(),
        "total_copies": Book.objects.aggregate(s=Sum("total_copies"))["s"] or 0,
        "available_copies": Book.objects.aggregate(s=Sum("available_copies"))["s"] or 0,
        "total_members": Member.objects.count(),
        "books_issued": IssueRecord.objects.filter(status="issued").count(),
        "books_returned": IssueRecord.objects.filter(status="returned").count(),
        "overdue": IssueRecord.objects.filter(status="issued", due_date__lt=today).count(),
        "total_fine_collected": str(
            IssueRecord.objects.filter(status="returned").aggregate(s=Sum("fine"))["s"] or 0),
    })
