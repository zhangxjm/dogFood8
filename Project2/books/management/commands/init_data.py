from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from books.models import Book, BookPage
from books.ocr_utils import process_page
from proofreading.models import ProofreadVersion, ProofreadTask
from comments.models import Annotation
from PIL import Image
import os
import random
from django.conf import settings

User = get_user_model()


class Command(BaseCommand):
    help = 'Initialize sample data for the ancient books platform'

    def handle(self, *args, **options):
        self.stdout.write('Starting data initialization...')

        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@example.com',
                'is_staff': True,
                'is_superuser': True,
                'nickname': '管理员',
            }
        )
        if created:
            admin_user.set_password('admin123456')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS('Created admin user: admin / admin123456'))

        volunteer1, created = User.objects.get_or_create(
            username='volunteer1',
            defaults={
                'email': 'volunteer1@example.com',
                'nickname': '古籍爱好者',
                'bio': '热爱古籍文化，愿意为文化传承贡献力量。',
            }
        )
        if created:
            volunteer1.set_password('volunteer123')
            volunteer1.save()
            self.stdout.write(self.style.SUCCESS('Created volunteer user: volunteer1 / volunteer123'))

        volunteer2, created = User.objects.get_or_create(
            username='volunteer2',
            defaults={
                'email': 'volunteer2@example.com',
                'nickname': '文字研究者',
                'bio': '专注于古文字研究和古籍整理工作。',
            }
        )
        if created:
            volunteer2.set_password('volunteer123')
            volunteer2.save()
            self.stdout.write(self.style.SUCCESS('Created volunteer user: volunteer2 / volunteer123'))

        sample_books = [
            {
                'title': '千字文',
                'author': '周兴嗣',
                'dynasty': '南朝',
                'description': '《千字文》是由南北朝时期梁朝散骑侍郎、给事中周兴嗣编纂的一篇韵文，由一千个不重复的汉字组成。',
                'pages': 5,
            },
            {
                'title': '论语',
                'author': '孔子及其弟子',
                'dynasty': '春秋',
                'description': '《论语》是儒家学派的经典著作之一，由孔子的弟子及其再传弟子编撰而成。',
                'pages': 8,
            },
            {
                'title': '道德经',
                'author': '老子',
                'dynasty': '春秋',
                'description': '《道德经》又称《老子》，是春秋时期老子（李耳）的哲学作品，是道家哲学思想的重要来源。',
                'pages': 6,
            },
        ]

        for book_data in sample_books:
            book, created = Book.objects.get_or_create(
                title=book_data['title'],
                defaults={
                    'author': book_data['author'],
                    'dynasty': book_data['dynasty'],
                    'description': book_data['description'],
                    'uploader': volunteer1,
                    'status': 'proofreading',
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created book: {book.title}'))

                pages_dir = os.path.join(settings.MEDIA_ROOT, 'book_pages')
                os.makedirs(pages_dir, exist_ok=True)

                for i in range(1, book_data['pages'] + 1):
                    img = Image.new('RGB', (800, 1000), color=(245, 235, 210))
                    from PIL import ImageDraw, ImageFont
                    draw = ImageDraw.Draw(img)

                    try:
                        font = ImageFont.truetype("arial.ttf", 24)
                    except Exception:
                        font = ImageFont.load_default()

                    draw.text((50, 30), f'第 {i} 页 / {book_data["pages"]} 页', fill=(100, 70, 30), font=font)
                    draw.text((50, 80), book_data['title'], fill=(80, 50, 20), font=font)

                    noise_pattern = [
                        (random.randint(0, 800), random.randint(0, 1000))
                        for _ in range(50)
                    ]
                    for x, y in noise_pattern:
                        draw.ellipse([x, y, x+3, y+3], fill=(180, 160, 130))

                    img_path = os.path.join(pages_dir, f'book_{book.id}_page_{i}.jpg')
                    img.save(img_path, 'JPEG', quality=85)

                    page = BookPage.objects.create(
                        book=book,
                        page_number=i,
                        image=f'book_pages/book_{book.id}_page_{i}.jpg',
                        uploader=volunteer1,
                    )

                    try:
                        process_page(page.id)
                    except Exception as e:
                        self.stdout.write(self.style.WARNING(f'Page {i} processing error: {e}'))

                    ProofreadTask.objects.get_or_create(page=page)

                    self.stdout.write(f'  - Created page {i}')

                book.total_pages = book_data['pages']
                book.save()

        first_book = Book.objects.filter(title='千字文').first()
        if first_book:
            first_page = first_book.pages.first()
            if first_page and first_page.ocr_text:
                version1 = ProofreadVersion.objects.create(
                    page=first_page,
                    text=first_page.ocr_text + '\n\n（校对：修正了3处错别字）',
                    proofreader=volunteer1,
                    comment='初次校对，修正了部分明显的OCR错误',
                )
                self.stdout.write(self.style.SUCCESS(f'Created proofread version for {first_book.title} page 1'))

                version2 = ProofreadVersion.objects.create(
                    page=first_page,
                    text=version1.text + '\n\n（二次校对：补充了标点符号）',
                    proofreader=volunteer2,
                    comment='二次校对，添加了标点符号',
                )
                self.stdout.write(self.style.SUCCESS(f'Created second proofread version'))

                first_page.status = 'proofread'
                first_page.save()

        if first_book:
            first_page = first_book.pages.first()
            if first_page:
                annotation1 = Annotation.objects.create(
                    book=first_book,
                    page=first_page,
                    annotation_type='note',
                    original_text='天地玄黄',
                    annotation_text='“天地玄黄”出自《易经》，意为天是青黑色的，地是黄色的。',
                    author=volunteer1,
                )
                self.stdout.write(self.style.SUCCESS(f'Created annotation for {first_book.title}'))

                annotation2 = Annotation.objects.create(
                    book=first_book,
                    page=first_page,
                    annotation_type='error',
                    original_text='宇宙洪荒',
                    annotation_text='建议此处断句应改为“宇宙洪荒。”',
                    author=volunteer2,
                )
                self.stdout.write(self.style.SUCCESS(f'Created second annotation'))

        volunteer1.proofread_count = 1
        volunteer1.contribution_points = 10
        volunteer1.save()

        volunteer2.proofread_count = 1
        volunteer2.contribution_points = 10
        volunteer2.save()

        self.stdout.write(self.style.SUCCESS('Data initialization completed successfully!'))
        self.stdout.write(f'Total books: {Book.objects.count()}')
        self.stdout.write(f'Total pages: {BookPage.objects.count()}')
        self.stdout.write(f'Total users: {User.objects.count()}')
