from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


class Book(models.Model):
    STATUS_CHOICES = [
        ('pending', '待处理'),
        ('processing', '处理中'),
        ('proofreading', '校对中'),
        ('completed', '已完成'),
    ]

    title = models.CharField(max_length=200, verbose_name='书名')
    author = models.CharField(max_length=100, blank=True, verbose_name='作者')
    dynasty = models.CharField(max_length=50, blank=True, verbose_name='朝代')
    description = models.TextField(blank=True, verbose_name='简介')
    cover_image = models.ImageField(upload_to='book_covers/', blank=True, null=True, verbose_name='封面图片')
    total_pages = models.IntegerField(default=0, verbose_name='总页数')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name='状态')
    uploader = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='uploaded_books', verbose_name='上传者')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '书籍'
        verbose_name_plural = verbose_name
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    def update_progress(self):
        total = self.pages.count()
        if total == 0:
            return 0
        proofread = self.pages.filter(status='proofread').count()
        return int(proofread / total * 100)


class BookPage(models.Model):
    STATUS_CHOICES = [
        ('pending', '待处理'),
        ('ocr_done', 'OCR完成'),
        ('proofreading', '校对中'),
        ('proofread', '已校对'),
    ]

    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='pages', verbose_name='所属书籍')
    page_number = models.IntegerField(verbose_name='页码')
    image = models.ImageField(upload_to='book_pages/', verbose_name='页面图片')
    cleaned_image = models.ImageField(upload_to='cleaned_pages/', blank=True, null=True, verbose_name='修复后图片')
    ocr_text = models.TextField(blank=True, verbose_name='OCR识别文本')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name='状态')
    ocr_confidence = models.FloatField(default=0, verbose_name='OCR置信度')
    uploader = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='uploaded_pages', verbose_name='上传者')
    created_at = models.DateTimeField(default=timezone.now, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '书籍页面'
        verbose_name_plural = verbose_name
        ordering = ['book', 'page_number']
        unique_together = ['book', 'page_number']

    def __str__(self):
        return f'{self.book.title} - 第{self.page_number}页'


class OCRResult(models.Model):
    page = models.ForeignKey(BookPage, on_delete=models.CASCADE, related_name='ocr_results', verbose_name='页面')
    text = models.TextField(verbose_name='识别文本')
    confidence = models.FloatField(default=0, verbose_name='置信度')
    engine = models.CharField(max_length=50, default='default', verbose_name='识别引擎')
    processed_at = models.DateTimeField(default=timezone.now, verbose_name='处理时间')

    class Meta:
        verbose_name = 'OCR结果'
        verbose_name_plural = verbose_name
        ordering = ['-processed_at']

    def __str__(self):
        return f'{self.page} - OCR结果'


class ImageProcessingLog(models.Model):
    page = models.ForeignKey(BookPage, on_delete=models.CASCADE, related_name='processing_logs', verbose_name='页面')
    operation = models.CharField(max_length=100, verbose_name='操作类型')
    success = models.BooleanField(default=True, verbose_name='是否成功')
    message = models.TextField(blank=True, verbose_name='消息')
    processed_at = models.DateTimeField(default=timezone.now, verbose_name='处理时间')

    class Meta:
        verbose_name = '图像处理日志'
        verbose_name_plural = verbose_name
        ordering = ['-processed_at']

    def __str__(self):
        return f'{self.page} - {self.operation}'
