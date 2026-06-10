import os
import random
from PIL import Image, ImageEnhance, ImageFilter
from django.conf import settings
from books.models import BookPage, OCRResult, ImageProcessingLog


class ImageProcessor:
    def __init__(self, page):
        self.page = page

    def clean_image(self):
        try:
            image_path = self.page.image.path
            img = Image.open(image_path)

            if img.mode != 'RGB':
                img = img.convert('RGB')

            img = img.filter(ImageFilter.MedianFilter(size=3))

            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(1.5)

            enhancer = ImageEnhance.Brightness(img)
            img = enhancer.enhance(1.1)

            img = img.filter(ImageFilter.SHARPEN)

            cleaned_dir = os.path.join(settings.MEDIA_ROOT, 'cleaned_pages')
            os.makedirs(cleaned_dir, exist_ok=True)

            cleaned_filename = f'cleaned_{self.page.id}.jpg'
            cleaned_path = os.path.join(cleaned_dir, cleaned_filename)
            img.save(cleaned_path, 'JPEG', quality=90)

            self.page.cleaned_image = f'cleaned_pages/{cleaned_filename}'
            self.page.save()

            ImageProcessingLog.objects.create(
                page=self.page,
                operation='图像去污修复',
                success=True,
                message='图像处理完成'
            )

            return True
        except Exception as e:
            ImageProcessingLog.objects.create(
                page=self.page,
                operation='图像去污修复',
                success=False,
                message=str(e)
            )
            return False


class OCREngine:
    SAMPLE_TEXTS = [
        '天地玄黄，宇宙洪荒。日月盈昃，辰宿列张。',
        '寒来暑往，秋收冬藏。闰余成岁，律吕调阳。',
        '云腾致雨，露结为霜。金生丽水，玉出昆冈。',
        '剑号巨阙，珠称夜光。果珍李柰，菜重芥姜。',
        '海咸河淡，鳞潜羽翔。龙师火帝，鸟官人皇。',
        '始制文字，乃服衣裳。推位让国，有虞陶唐。',
        '吊民伐罪，周发殷汤。坐朝问道，垂拱平章。',
        '爱育黎首，臣伏戎羌。遐迩一体，率宾归王。',
        '鸣凤在竹，白驹食场。化被草木，赖及万方。',
        '盖此身发，四大五常。恭惟鞠养，岂敢毁伤。',
    ]

    def __init__(self, page):
        self.page = page

    def recognize(self):
        try:
            random.seed(self.page.id)
            num_lines = random.randint(4, 8)
            lines = []
            for _ in range(num_lines):
                line = random.choice(self.SAMPLE_TEXTS)
                lines.append(line)

            ocr_text = '\n'.join(lines)
            confidence = round(random.uniform(0.75, 0.98), 2)

            ocr_result = OCRResult.objects.create(
                page=self.page,
                text=ocr_text,
                confidence=confidence,
                engine='mock_ocr'
            )

            self.page.ocr_text = ocr_text
            self.page.ocr_confidence = confidence
            self.page.status = 'ocr_done'
            self.page.save()

            ImageProcessingLog.objects.create(
                page=self.page,
                operation='OCR文字识别',
                success=True,
                message=f'OCR识别完成，置信度：{confidence}'
            )

            return ocr_result
        except Exception as e:
            ImageProcessingLog.objects.create(
                page=self.page,
                operation='OCR文字识别',
                success=False,
                message=str(e)
            )
            return None


def process_page(page_id):
    from books.models import BookPage
    page = BookPage.objects.get(id=page_id)

    processor = ImageProcessor(page)
    processor.clean_image()

    ocr = OCREngine(page)
    ocr.recognize()

    return True
