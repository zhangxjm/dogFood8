from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
from books.models import BookPage, Book

User = get_user_model()


class Annotation(models.Model):
    ANNOTATION_TYPES = [
        ('text', '文字注释'),
        ('translation', '译文'),
        ('punctuation', '标点标注'),
        ('note', '备注'),
        ('error', '勘误'),
    ]

    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='annotations', verbose_name='书籍')
    page = models.ForeignKey(BookPage, on_delete=models.CASCADE, related_name='annotations', verbose_name='页面')
    annotation_type = models.CharField(max_length=20, choices=ANNOTATION_TYPES, default='note', verbose_name='注释类型')
    text_position = models.CharField(max_length=100, blank=True, verbose_name='文字位置')
    original_text = models.TextField(blank=True, verbose_name='原文')
    annotation_text = models.TextField(verbose_name='注释内容')
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='annotations', verbose_name='作者')
    is_resolved = models.BooleanField(default=False, verbose_name='是否已解决')
    resolved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='resolved_annotations', verbose_name='解决者')
    resolved_at = models.DateTimeField(null=True, blank=True, verbose_name='解决时间')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '注释'
        verbose_name_plural = verbose_name
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.page} - {self.get_annotation_type_display()}'


class AnnotationReply(models.Model):
    annotation = models.ForeignKey(Annotation, on_delete=models.CASCADE, related_name='replies', verbose_name='注释')
    content = models.TextField(verbose_name='回复内容')
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='annotation_replies', verbose_name='作者')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')

    class Meta:
        verbose_name = '注释回复'
        verbose_name_plural = verbose_name
        ordering = ['created_at']

    def __str__(self):
        return f'{self.annotation} - 回复'
