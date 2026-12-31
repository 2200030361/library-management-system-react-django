from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BookViewSet, IssueRecordViewSet, MemberViewSet, dashboard_stats

router = DefaultRouter()
router.register("books", BookViewSet, basename="book")
router.register("members", MemberViewSet, basename="member")
router.register("issues", IssueRecordViewSet, basename="issue")

urlpatterns = [
    path("dashboard/", dashboard_stats, name="dashboard"),
    path("", include(router.urls)),
]
