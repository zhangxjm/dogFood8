from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
from books.models import Book

User = get_user_model()


class ExportTask(models.Model):
    EXPORT_TYPES = [
        ('pdf', 'PDF格式'),
        ('epub', 'EPUB格式'),
    ]

    STATUS_CHOICES = [
        ('pending', '待处理'),
        ('processing', '处理中'),
        ('completed', '已完成'),
        ('failed', '失败'),
    ]

    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='export_tasks', verbose_name='书籍')
    export_type = models.CharField(max_length=10, choices=EXPORT_TYPES, verbose_name='导出类型')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name='状态')
    file = models.FileField(upload_to='exports/', blank=True, null=True, verbose_name='导出文件')
    requester = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='export_tasks', verbose_name='请求者')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name='完成时间')
    error_message = models.TextField(blank=True, verbose_name='错误信息')

    class Meta:
        verbose_name = '导出任务'
        verbose_name_plural = verbose_name
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.book.title} - {self.get_export_type_display()}'
