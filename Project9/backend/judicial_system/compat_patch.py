import copy
from django.template import context


def _basecontext_copy(self):
    duplicate = object.__new__(type(self))
    for key, value in vars(self).items():
        if key == 'dicts':
            duplicate.dicts = value[:]
        else:
            setattr(duplicate, key, copy.copy(value))
    return duplicate


def apply_patches():
    context.BaseContext.__copy__ = _basecontext_copy
    context.Context.__copy__ = _basecontext_copy
    context.RequestContext.__copy__ = _basecontext_copy
