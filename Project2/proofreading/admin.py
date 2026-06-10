from django.contrib import admin
from .models import ProofreadVersion, ProofreadTask


@admin.register(ProofreadVersion)
class ProofreadVersionAdmin(admin.ModelAdmin):
    list_display = ('page', 'version_number', 'proofreader', 'is_approved', 'created_at')
    list_filter = ('is_approved',)
    search_fields = ('page__book__title', 'text')
    date_hierarchy = 'created_at'


@admin.register(ProofreadTask)
class ProofreadTaskAdmin(admin.ModelAdmin):
    list_display = ('page', 'status', 'assigned_to', 'assigned_at', 'created_at')
    list_filter = ('status',)
    date_hierarchy = 'created_at'
