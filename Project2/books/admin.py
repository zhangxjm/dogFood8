from django.contrib import admin
from .models import Book, BookPage, OCRResult, ImageProcessingLog


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'dynasty', 'status', 'total_pages', 'uploader', 'created_at')
    list_filter = ('status', 'dynasty')
    search_fields = ('title', 'author', 'description')
    date_hierarchy = 'created_at'


@admin.register(BookPage)
class BookPageAdmin(admin.ModelAdmin):
    list_display = ('book', 'page_number', 'status', 'ocr_confidence', 'created_at')
    list_filter = ('status',)
    search_fields = ('book__title', 'ocr_text')


@admin.register(OCRResult)
class OCRResultAdmin(admin.ModelAdmin):
    list_display = ('page', 'confidence', 'engine', 'processed_at')
    list_filter = ('engine',)


@admin.register(ImageProcessingLog)
class ImageProcessingLogAdmin(admin.ModelAdmin):
    list_display = ('page', 'operation', 'success', 'processed_at')
    list_filter = ('operation', 'success')
