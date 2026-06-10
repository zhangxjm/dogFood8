from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from .models import Book, BookPage
from .forms import BookForm, BookPageForm, MultiPageUploadForm
from .ocr_utils import process_page
from proofreading.models import ProofreadTask


def book_list(request):
    books = Book.objects.all()
    status = request.GET.get('status', '')
    if status:
        books = books.filter(status=status)

    paginator = Paginator(books, 12)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'books': page_obj,
        'status': status,
    }
    return render(request, 'books/book_list.html', context)


def book_detail(request, book_id):
    book = get_object_or_404(Book, id=book_id)
    pages = book.pages.all().order_by('page_number')

    page_number = request.GET.get('page', 1)
    paginator = Paginator(pages, 20)
    page_obj = paginator.get_page(page_number)

    progress = book.update_progress()

    context = {
        'book': book,
        'pages': page_obj,
        'progress': progress,
    }
    return render(request, 'books/book_detail.html', context)


@login_required
def book_create(request):
    if request.method == 'POST':
        form = BookForm(request.POST, request.FILES)
        if form.is_valid():
            book = form.save(commit=False)
            book.uploader = request.user
            book.save()
            messages.success(request, '书籍创建成功！')
            return redirect('books:book_detail', book_id=book.id)
    else:
        form = BookForm()
    return render(request, 'books/book_form.html', {'form': form, 'title': '上传书籍'})


@login_required
def book_edit(request, book_id):
    book = get_object_or_404(Book, id=book_id)
    if request.method == 'POST':
        form = BookForm(request.POST, request.FILES, instance=book)
        if form.is_valid():
            form.save()
            messages.success(request, '书籍信息已更新！')
            return redirect('books:book_detail', book_id=book.id)
    else:
        form = BookForm(instance=book)
    return render(request, 'books/book_form.html', {'form': form, 'title': '编辑书籍'})


def page_detail(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)
    annotations = page.annotations.filter(is_resolved=False)

    context = {
        'page': page,
        'annotations': annotations,
    }
    return render(request, 'books/page_detail.html', context)


@login_required
def page_upload(request, book_id):
    book = get_object_or_404(Book, id=book_id)

    if request.method == 'POST':
        form = MultiPageUploadForm(request.POST, request.FILES)
        if form.is_valid():
            start_page = form.cleaned_data['start_page']
            images = request.FILES.getlist('images')

            for idx, image in enumerate(images):
                page_num = start_page + idx
                existing = BookPage.objects.filter(book=book, page_number=page_num).first()
                if existing:
                    continue

                page = BookPage.objects.create(
                    book=book,
                    page_number=page_num,
                    image=image,
                    uploader=request.user
                )

                try:
                    process_page(page.id)
                except Exception:
                    pass

                ProofreadTask.objects.get_or_create(page=page)

            book.total_pages = book.pages.count()
            book.status = 'proofreading'
            book.save()

            messages.success(request, f'成功上传 {len(images)} 个页面！')
            return redirect('books:book_detail', book_id=book.id)
    else:
        form = MultiPageUploadForm()

    return render(request, 'books/page_upload.html', {'form': form, 'book': book})


@login_required
def page_edit(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)
    if request.method == 'POST':
        form = BookPageForm(request.POST, request.FILES, instance=page)
        if form.is_valid():
            form.save()
            messages.success(request, '页面信息已更新！')
            return redirect('books:page_detail', page_id=page.id)
    else:
        form = BookPageForm(instance=page)
    return render(request, 'books/page_form.html', {'form': form, 'page': page})


@login_required
def page_delete(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)
    book_id = page.book.id
    if request.method == 'POST':
        page.delete()
        messages.success(request, '页面已删除！')
        return redirect('books:book_detail', book_id=book_id)
    return render(request, 'books/page_confirm_delete.html', {'page': page})
