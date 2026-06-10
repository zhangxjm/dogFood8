from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from django.utils import timezone
from books.models import BookPage, Book
from .models import Annotation, AnnotationReply
from .forms import AnnotationForm, AnnotationReplyForm


def annotation_list(request, book_id=None):
    if book_id:
        book = get_object_or_404(Book, id=book_id)
        annotations = Annotation.objects.filter(book=book)
    else:
        book = None
        annotations = Annotation.objects.all()

    annotation_type = request.GET.get('type', '')
    if annotation_type:
        annotations = annotations.filter(annotation_type=annotation_type)

    is_resolved = request.GET.get('resolved', '')
    if is_resolved == 'true':
        annotations = annotations.filter(is_resolved=True)
    elif is_resolved == 'false':
        annotations = annotations.filter(is_resolved=False)

    annotations = annotations.select_related('page', 'author', 'book').order_by('-created_at')

    paginator = Paginator(annotations, 20)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'annotations': page_obj,
        'book': book,
        'annotation_type': annotation_type,
        'is_resolved': is_resolved,
    }
    return render(request, 'comments/annotation_list.html', context)


@login_required
def annotation_create(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)

    if request.method == 'POST':
        form = AnnotationForm(request.POST)
        if form.is_valid():
            annotation = form.save(commit=False)
            annotation.page = page
            annotation.book = page.book
            annotation.author = request.user
            annotation.save()
            messages.success(request, '注释添加成功！')
            return redirect('comments:annotation_detail', annotation_id=annotation.id)
    else:
        form = AnnotationForm()

    context = {
        'form': form,
        'page': page,
    }
    return render(request, 'comments/annotation_form.html', context)


def annotation_detail(request, annotation_id):
    annotation = get_object_or_404(Annotation, id=annotation_id)
    replies = annotation.replies.select_related('author').all()

    reply_form = AnnotationReplyForm()

    context = {
        'annotation': annotation,
        'replies': replies,
        'reply_form': reply_form,
    }
    return render(request, 'comments/annotation_detail.html', context)


@login_required
def annotation_reply(request, annotation_id):
    annotation = get_object_or_404(Annotation, id=annotation_id)

    if request.method == 'POST':
        form = AnnotationReplyForm(request.POST)
        if form.is_valid():
            reply = form.save(commit=False)
            reply.annotation = annotation
            reply.author = request.user
            reply.save()
            messages.success(request, '回复成功！')
            return redirect('comments:annotation_detail', annotation_id=annotation.id)

    return redirect('comments:annotation_detail', annotation_id=annotation.id)


@login_required
def annotation_resolve(request, annotation_id):
    annotation = get_object_or_404(Annotation, id=annotation_id)

    if request.method == 'POST':
        annotation.is_resolved = True
        annotation.resolved_by = request.user
        annotation.resolved_at = timezone.now()
        annotation.save()
        messages.success(request, '注释已标记为已解决！')

    return redirect('comments:annotation_detail', annotation_id=annotation.id)


@login_required
def annotation_delete(request, annotation_id):
    annotation = get_object_or_404(Annotation, id=annotation_id)
    book_id = annotation.book.id

    if request.method == 'POST':
        if annotation.author == request.user or request.user.is_staff:
            annotation.delete()
            messages.success(request, '注释已删除！')
        else:
            messages.error(request, '您没有权限删除此注释。')
        return redirect('comments:annotation_list')

    return render(request, 'comments/annotation_confirm_delete.html', {'annotation': annotation})
