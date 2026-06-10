from django.contrib import admin
from .models import ExportTask


@admin.register(ExportTask)
class ExportTaskAdmin(admin.ModelAdmin):
    list_display = ('book', 'export_type', 'status', 'requester', 'created_at', 'completed_at')
    list_filter = ('export_type', 'status')
    search_fields = ('book__title',)
    date_hierarchy = 'created_at'
