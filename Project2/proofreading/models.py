from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
from books.models import BookPage

User = get_user_model()


class ProofreadVersion(models.Model):
    page = models.ForeignKey(BookPage, on_delete=models.CASCADE, related_name='versions', verbose_name='页面')
    text = models.TextField(verbose_name='校对文本')
    version_number = models.IntegerField(default=1, verbose_name='版本号')
    proofreader = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='proofread_versions', verbose_name='校对者')
    comment = models.CharField(max_length=200, blank=True, verbose_name='版本说明')
    is_approved = models.BooleanField(default=False, verbose_name='是否通过')
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_versions', verbose_name='审核者')
    approved_at = models.DateTimeField(null=True, blank=True, verbose_name='审核时间')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')

    class Meta:
        verbose_name = '校对版本'
        verbose_name_plural = verbose_name
        ordering = ['page', '-version_number']
        unique_together = ['page', 'version_number']

    def __str__(self):
        return f'{self.page} - 版本{self.version_number}'

    def save(self, *args, **kwargs):
        if not self.pk:
            max_version = ProofreadVersion.objects.filter(page=self.page).aggregate(models.Max('version_number'))['version_number__max']
            self.version_number = (max_version or 0) + 1
        super().save(*args, **kwargs)


class ProofreadTask(models.Model):
    STATUS_CHOICES = [
        ('open', '待领取'),
        ('in_progress', '进行中'),
        ('completed', '已完成'),
        ('reviewing', '审核中'),
    ]

    page = models.OneToOneField(BookPage, on_delete=models.CASCADE, related_name='proofread_task', verbose_name='页面')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open', verbose_name='状态')
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tasks', verbose_name='分配给')
    assigned_at = models.DateTimeField(null=True, blank=True, verbose_name='分配时间')
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name='完成时间')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')

    class Meta:
        verbose_name = '校对任务'
        verbose_name_plural = verbose_name
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.page} - {self.get_status_display()}'
