from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CaseViewSet, EvidenceViewSet, EvidenceVerificationLogViewSet,
    JudicialDocumentViewSet, CourtHearingViewSet, ElectronicContractViewSet
)

router = DefaultRouter()
router.register(r'cases', CaseViewSet)
router.register(r'evidences', EvidenceViewSet)
router.register(r'verifications', EvidenceVerificationLogViewSet)
router.register(r'documents', JudicialDocumentViewSet)
router.register(r'hearings', CourtHearingViewSet)
router.register(r'contracts', ElectronicContractViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
