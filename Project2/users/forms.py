from django import forms
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from .models import User


class RegisterForm(UserCreationForm):
    email = forms.EmailField(required=True, label='邮箱')
    nickname = forms.CharField(required=False, label='昵称')

    class Meta:
        model = User
        fields = ('username', 'nickname', 'email', 'password1', 'password2')
        labels = {
            'username': '用户名',
        }


class LoginForm(AuthenticationForm):
    class Meta:
        model = User
        fields = ('username', 'password')


class UserProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ('nickname', 'avatar', 'bio')
        labels = {
            'nickname': '昵称',
            'avatar': '头像',
            'bio': '个人简介',
        }
