from django.contrib import admin
from .models import Annotation, AnnotationReply


@admin.register(Annotation)
class AnnotationAdmin(admin.ModelAdmin):
    list_display = ('book', 'page', 'annotation_type', 'author', 'is_resolved', 'created_at')
    list_filter = ('annotation_type', 'is_resolved')
    search_fields = ('annotation_text', 'original_text')
    date_hierarchy = 'created_at'


@admin.register(AnnotationReply)
class AnnotationReplyAdmin(admin.ModelAdmin):
    list_display = ('annotation', 'author', 'created_at')
    search_fields = ('content',)
