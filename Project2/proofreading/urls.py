from django.urls import path
from . import views

app_name = 'proofreading'

urlpatterns = [
    path('', views.task_list, name='task_list'),
    path('my/', views.my_tasks, name='my_tasks'),
    path('task/<int:task_id>/claim/', views.claim_task, name='claim_task'),
    path('page/<int:page_id>/', views.proofread_page, name='proofread_page'),
    path('page/<int:page_id>/versions/', views.version_history, name='version_history'),
    path('page/<int:page_id>/compare/', views.version_compare, name='version_compare'),
    path('version/<int:version_id>/', views.version_detail, name='version_detail'),
]
