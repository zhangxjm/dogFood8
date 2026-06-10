from django import forms
from .models import Annotation, AnnotationReply


class AnnotationForm(forms.ModelForm):
    class Meta:
        model = Annotation
        fields = ['annotation_type', 'text_position', 'original_text', 'annotation_text']
        labels = {
            'annotation_type': '注释类型',
            'text_position': '文字位置',
            'original_text': '原文',
            'annotation_text': '注释内容',
        }
        widgets = {
            'annotation_text': forms.Textarea(attrs={'rows': 4}),
            'original_text': forms.Textarea(attrs={'rows': 3}),
        }


class AnnotationReplyForm(forms.ModelForm):
    class Meta:
        model = AnnotationReply
        fields = ['content']
        labels = {
            'content': '回复内容',
        }
        widgets = {
            'content': forms.Textarea(attrs={'rows': 3}),
        }
