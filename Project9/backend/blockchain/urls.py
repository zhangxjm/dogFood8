from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    BlockViewSet, TransactionViewSet, ChainNodeViewSet,
    BlockchainViewSet, EvidenceOnChainViewSet, DocumentOnChainViewSet,
    ContractOnChainViewSet, HearingOnChainViewSet
)

router = DefaultRouter()
router.register(r'blocks', BlockViewSet)
router.register(r'transactions', TransactionViewSet)
router.register(r'nodes', ChainNodeViewSet)
router.register(r'evidence-chain', EvidenceOnChainViewSet)
router.register(r'document-chain', DocumentOnChainViewSet)
router.register(r'contract-chain', ContractOnChainViewSet)
router.register(r'hearing-chain', HearingOnChainViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('stats/', BlockchainViewSet.as_view({'get': 'stats'}), name='blockchain-stats'),
    path('mine/', BlockchainViewSet.as_view({'post': 'mine'}), name='blockchain-mine'),
    path('validate/', BlockchainViewSet.as_view({'get': 'validate'}), name='blockchain-validate'),
    path('verify-evidence/<int:pk>/', BlockchainViewSet.as_view({'get': 'verify_evidence'}), name='verify-evidence-chain'),
]
