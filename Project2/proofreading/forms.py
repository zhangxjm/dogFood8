from django import forms
from .models import ProofreadVersion


class ProofreadForm(forms.Form):
    text = forms.CharField(
        widget=forms.Textarea(attrs={'rows': 20, 'class': 'form-control proofread-textarea'}),
        label='校对文本'
    )
    comment = forms.CharField(
        max_length=200,
        required=False,
        widget=forms.TextInput(attrs={'class': 'form-control'}),
        label='版本说明'
    )


class VersionCompareForm(forms.Form):
    version1 = forms.ChoiceField(label='版本一', required=True)
    version2 = forms.ChoiceField(label='版本二', required=True)

    def __init__(self, page, *args, **kwargs):
        super().__init__(*args, **kwargs)
        versions = page.versions.all().order_by('-version_number')
        choices = [(v.id, f'版本 {v.version_number} - {v.proofreader.username if v.proofreader else "系统"}') for v in versions]
        self.fields['version1'].choices = choices
        self.fields['version2'].choices = choices
        if choices:
            self.fields['version1'].initial = choices[0][0]
            if len(choices) > 1:
                self.fields['version2'].initial = choices[1][0]
