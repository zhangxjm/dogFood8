from django.urls import path
from . import views

app_name = 'comments'

urlpatterns = [
    path('', views.annotation_list, name='annotation_list'),
    path('book/<int:book_id>/', views.annotation_list, name='annotation_list_by_book'),
    path('<int:annotation_id>/', views.annotation_detail, name='annotation_detail'),
    path('page/<int:page_id>/add/', views.annotation_create, name='annotation_create'),
    path('<int:annotation_id>/reply/', views.annotation_reply, name='annotation_reply'),
    path('<int:annotation_id>/resolve/', views.annotation_resolve, name='annotation_resolve'),
    path('<int:annotation_id>/delete/', views.annotation_delete, name='annotation_delete'),
]
