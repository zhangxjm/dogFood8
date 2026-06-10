from django.urls import path
from . import views

app_name = 'export'

urlpatterns = [
    path('', views.export_list, name='export_list'),
    path('book/<int:book_id>/create/', views.export_create, name='export_create'),
    path('<int:task_id>/download/', views.export_download, name='export_download'),
    path('<int:task_id>/delete/', views.export_delete, name='export_delete'),
]
