from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from evidence.page_views import (
    dashboard, cases, evidences, blockchain, graph,
    analysis, verification, documents, contracts
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', dashboard, name='dashboard'),
    path('cases/', cases, name='cases'),
    path('evidences/', evidences, name='evidences'),
    path('blockchain/', blockchain, name='blockchain'),
    path('graph/', graph, name='graph'),
    path('analysis/', analysis, name='analysis'),
    path('verification/', verification, name='verification'),
    path('documents/', documents, name='documents'),
    path('contracts/', contracts, name='contracts'),
    path('api/evidence/', include('evidence.urls')),
    path('api/blockchain/', include('blockchain.urls')),
    path('api/graph/', include('case_graph.urls')),
    path('api/analysis/', include('data_analysis.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
