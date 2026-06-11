from django.urls import path
from .views import CaseGraphViewSet

urlpatterns = [
    path('statistics/', CaseGraphViewSet.as_view({'get': 'statistics'}), name='graph-statistics'),
    path('case-graph/', CaseGraphViewSet.as_view({'get': 'case_graph'}), name='case-graph'),
    path('search-person/', CaseGraphViewSet.as_view({'get': 'search_person'}), name='search-person'),
    path('person-cases/', CaseGraphViewSet.as_view({'get': 'person_cases'}), name='person-cases'),
    path('cases/', CaseGraphViewSet.as_view({'get': 'cases'}), name='graph-cases'),
    path('sync/', CaseGraphViewSet.as_view({'post': 'sync'}), name='graph-sync'),
]
