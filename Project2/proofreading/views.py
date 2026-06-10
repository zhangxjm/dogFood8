from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from django.utils import timezone
from books.models import BookPage, Book
from .models import ProofreadVersion, ProofreadTask
from .forms import ProofreadForm, VersionCompareForm
from .diff_utils import generate_diff_html


def task_list(request):
    tasks = ProofreadTask.objects.select_related('page', 'page__book').all()
    status = request.GET.get('status', '')
    if status:
        tasks = tasks.filter(status=status)

    paginator = Paginator(tasks, 20)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'tasks': page_obj,
        'status': status,
    }
    return render(request, 'proofreading/task_list.html', context)


@login_required
def my_tasks(request):
    tasks = ProofreadTask.objects.filter(assigned_to=request.user).select_related('page', 'page__book')
    status = request.GET.get('status', '')
    if status:
        tasks = tasks.filter(status=status)

    paginator = Paginator(tasks, 20)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'tasks': page_obj,
        'status': status,
    }
    return render(request, 'proofreading/my_tasks.html', context)


@login_required
def claim_task(request, task_id):
    task = get_object_or_404(ProofreadTask, id=task_id)
    if task.status != 'open':
        messages.error(request, '该任务已被领取或完成。')
        return redirect('proofreading:task_list')

    task.status = 'in_progress'
    task.assigned_to = request.user
    task.assigned_at = timezone.now()
    task.save()

    task.page.status = 'proofreading'
    task.page.save()

    messages.success(request, '任务领取成功！')
    return redirect('proofreading:proofread_page', page_id=task.page.id)


@login_required
def proofread_page(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)
    versions = page.versions.all().order_by('-version_number')

    task = ProofreadTask.objects.filter(page=page).first()

    initial_text = page.ocr_text
    if versions.exists():
        initial_text = versions.first().text

    if request.method == 'POST':
        form = ProofreadForm(request.POST)
        if form.is_valid():
            version = ProofreadVersion.objects.create(
                page=page,
                text=form.cleaned_data['text'],
                proofreader=request.user,
                comment=form.cleaned_data.get('comment', '')
            )

            page.status = 'proofread'
            page.save()

            if task:
                task.status = 'completed'
                task.completed_at = timezone.now()
                task.save()

            user = request.user
            user.proofread_count += 1
            user.contribution_points += 10
            user.save()

            messages.success(request, f'校对完成！已保存为版本 {version.version_number}')
            return redirect('proofreading:proofread_page', page_id=page.id)
    else:
        form = ProofreadForm(initial={'text': initial_text})

    context = {
        'page': page,
        'form': form,
        'versions': versions,
        'task': task,
    }
    return render(request, 'proofreading/proofread_page.html', context)


def version_history(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)
    versions = page.versions.all().order_by('-version_number')

    context = {
        'page': page,
        'versions': versions,
    }
    return render(request, 'proofreading/version_history.html', context)


def version_compare(request, page_id):
    page = get_object_or_404(BookPage, id=page_id)
    form = VersionCompareForm(page, request.GET or None)

    diff_html = None
    version1_obj = None
    version2_obj = None

    if form.is_valid() and request.GET:
        v1_id = form.cleaned_data['version1']
        v2_id = form.cleaned_data['version2']

        version1_obj = ProofreadVersion.objects.get(id=v1_id)
        version2_obj = ProofreadVersion.objects.get(id=v2_id)

        diff_html = generate_diff_html(version1_obj.text, version2_obj.text)

    context = {
        'page': page,
        'form': form,
        'diff_html': diff_html,
        'version1': version1_obj,
        'version2': version2_obj,
    }
    return render(request, 'proofreading/version_compare.html', context)


def version_detail(request, version_id):
    version = get_object_or_404(ProofreadVersion, id=version_id)

    context = {
        'version': version,
        'page': version.page,
    }
    return render(request, 'proofreading/version_detail.html', context)
