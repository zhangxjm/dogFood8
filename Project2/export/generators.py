import os
from django.conf import settings
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image as RLImage
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from ebooklib import epub
from PIL import Image as PILImage
from books.models import Book


class PDFGenerator:
    def __init__(self, book):
        self.book = book

    def _register_fonts(self):
        try:
            font_path = os.path.join(settings.BASE_DIR, 'static', 'fonts', 'NotoSansSC-Regular.ttf')
            if os.path.exists(font_path):
                pdfmetrics.registerFont(TTFont('NotoSansSC', font_path))
                return 'NotoSansSC'
        except Exception:
            pass
        return 'Helvetica'

    def generate(self):
        book = self.book
        pages = book.pages.all().order_by('page_number')

        export_dir = os.path.join(settings.MEDIA_ROOT, 'exports')
        os.makedirs(export_dir, exist_ok=True)

        filename = f'{book.title}.pdf'
        filepath = os.path.join(export_dir, filename)

        doc = SimpleDocTemplate(
            filepath,
            pagesize=A4,
            rightMargin=0.75 * inch,
            leftMargin=0.75 * inch,
            topMargin=1 * inch,
            bottomMargin=1 * inch
        )

        font_name = self._register_fonts()

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Title'],
            fontName=font_name,
            fontSize=24,
            leading=30,
            alignment=TA_CENTER,
            spaceAfter=30
        )
        author_style = ParagraphStyle(
            'CustomAuthor',
            parent=styles['Normal'],
            fontName=font_name,
            fontSize=14,
            leading=20,
            alignment=TA_CENTER,
            spaceAfter=20
        )
        body_style = ParagraphStyle(
            'CustomBody',
            parent=styles['Normal'],
            fontName=font_name,
            fontSize=12,
            leading=20,
            alignment=TA_JUSTIFY,
            firstLineIndent=24
        )
        page_num_style = ParagraphStyle(
            'PageNum',
            parent=styles['Normal'],
            fontName=font_name,
            fontSize=10,
            alignment=TA_CENTER
        )

        story = []

        story.append(Spacer(1, 2 * inch))
        story.append(Paragraph(book.title, title_style))
        if book.author:
            story.append(Paragraph(f'作者：{book.author}', author_style))
        if book.dynasty:
            story.append(Paragraph(f'朝代：{book.dynasty}', author_style))
        story.append(PageBreak())

        if book.description:
            story.append(Paragraph('内容简介', styles['Heading2']))
            story.append(Spacer(1, 0.2 * inch))
            desc_lines = book.description.split('\n')
            for line in desc_lines:
                if line.strip():
                    story.append(Paragraph(line, body_style))
            story.append(PageBreak())

        for page in pages:
            story.append(Paragraph(f'第 {page.page_number} 页', styles['Heading3']))
            story.append(Spacer(1, 0.2 * inch))

            text = page.ocr_text
            if page.versions.exists():
                latest_version = page.versions.order_by('-version_number').first()
                text = latest_version.text

            if text:
                lines = text.split('\n')
                for line in lines:
                    if line.strip():
                        story.append(Paragraph(line, body_style))
                        story.append(Spacer(1, 6))

            story.append(PageBreak())

        doc.build(story)

        return f'exports/{filename}'


class EPUBGenerator:
    def __init__(self, book):
        self.book = book

    def generate(self):
        book = self.book
        pages = book.pages.all().order_by('page_number')

        export_dir = os.path.join(settings.MEDIA_ROOT, 'exports')
        os.makedirs(export_dir, exist_ok=True)

        filename = f'{book.title}.epub'
        filepath = os.path.join(export_dir, filename)

        epub_book = epub.EpubBook()
        epub_book.set_identifier(f'book_{book.id}')
        epub_book.set_title(book.title)
        epub_book.set_language('zh')

        if book.author:
            epub_book.add_author(book.author)

        intro_html = f'''
        <html>
        <head><title>{book.title}</title></head>
        <body>
        <h1>{book.title}</h1>
        {f'<p>作者：{book.author}</p>' if book.author else ''}
        {f'<p>朝代：{book.dynasty}</p>' if book.dynasty else ''}
        </body>
        </html>
        '''

        intro_chapter = epub.EpubHtml(title='封面', file_name='intro.xhtml', lang='zh')
        intro_chapter.content = intro_html
        epub_book.add_item(intro_chapter)

        chapters = []
        chapters.append(intro_chapter)

        for page in pages:
            text = page.ocr_text
            if page.versions.exists():
                latest_version = page.versions.order_by('-version_number').first()
                text = latest_version.text

            text_html = text.replace('\n', '<br/>') if text else ''

            chapter = epub.EpubHtml(
                title=f'第 {page.page_number} 页',
                file_name=f'page_{page.page_number}.xhtml',
                lang='zh'
            )
            chapter.content = f'<h2>第 {page.page_number} 页</h2><p>{text_html}</p>'
            epub_book.add_item(chapter)
            chapters.append(chapter)

        epub_book.toc = chapters
        epub_book.add_item(epub.EpubNcx())
        epub_book.add_item(epub.EpubNav())

        style = 'body { font-family: serif; } h1, h2 { text-align: center; }'
        nav_css = epub.EpubItem(
            uid='style_nav',
            file_name='style/nav.css',
            media_type='text/css',
            content=style
        )
        epub_book.add_item(nav_css)

        epub_book.spine = ['nav'] + chapters

        epub.write_epub(filepath, epub_book, {})

        return f'exports/{filename}'


def generate_export(export_task_id):
    from .models import ExportTask
    from django.utils import timezone

    task = ExportTask.objects.get(id=export_task_id)
    task.status = 'processing'
    task.save()

    try:
        if task.export_type == 'pdf':
            generator = PDFGenerator(task.book)
            file_path = generator.generate()
        elif task.export_type == 'epub':
            generator = EPUBGenerator(task.book)
            file_path = generator.generate()
        else:
            raise ValueError(f'不支持的导出类型：{task.export_type}')

        task.file = file_path
        task.status = 'completed'
        task.completed_at = timezone.now()
        task.save()

        return True
    except Exception as e:
        task.status = 'failed'
        task.error_message = str(e)
        task.save()
        return False
