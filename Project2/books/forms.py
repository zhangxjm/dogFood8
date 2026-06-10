from django import forms
from .models import Book, BookPage


class BookForm(forms.ModelForm):
    class Meta:
        model = Book
        fields = ['title', 'author', 'dynasty', 'description', 'cover_image']
        labels = {
            'title': '书名',
            'author': '作者',
            'dynasty': '朝代',
            'description': '简介',
            'cover_image': '封面图片',
        }
        widgets = {
            'description': forms.Textarea(attrs={'rows': 4}),
        }


class BookPageForm(forms.ModelForm):
    class Meta:
        model = BookPage
        fields = ['page_number', 'image']
        labels = {
            'page_number': '页码',
            'image': '页面图片',
        }


class MultiPageUploadForm(forms.Form):
    start_page = forms.IntegerField(min_value=1, initial=1, label='起始页码')

