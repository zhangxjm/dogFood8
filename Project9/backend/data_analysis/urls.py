from django.urls import path
from .views import DataAnalysisViewSet

urlpatterns = [
    path('dashboard/', DataAnalysisViewSet.as_view({'get': 'dashboard'}), name='analysis-dashboard'),
    path('case-trend/', DataAnalysisViewSet.as_view({'get': 'case_trend'}), name='case-trend'),
    path('verification-rate/', DataAnalysisViewSet.as_view({'get': 'verification_rate'}), name='verification-rate'),
    path('blockchain-stats/', DataAnalysisViewSet.as_view({'get': 'blockchain_stats'}), name='blockchain-stats'),
    path('clean-data/', DataAnalysisViewSet.as_view({'post': 'clean_data'}), name='clean-data'),
]
