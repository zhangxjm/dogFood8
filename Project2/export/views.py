from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from django.http import FileResponse
from django.conf import settings
import os
from books.models import Book
from .models import ExportTask
from .generators import generate_export


@login_required
def export_list(request):
    tasks = ExportTask.objects.filter(requester=request.user).order_by('-created_at')

    paginator = Paginator(tasks, 20)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'tasks': page_obj,
    }
    return render(request, 'export/export_list.html', context)


@login_required
def export_create(request, book_id):
    book = get_object_or_404(Book, id=book_id)

    if request.method == 'POST':
        export_type = request.POST.get('export_type', 'pdf')

        task = ExportTask.objects.create(
            book=book,
            export_type=export_type,
            requester=request.user
        )

        try:
            generate_export(task.id)
            messages.success(request, '导出任务已完成！')
        except Exception as e:
            messages.error(request, f'导出失败：{str(e)}')

        return redirect('export:export_list')

    context = {
        'book': book,
    }
    return render(request, 'export/export_form.html', context)


@login_required
def export_download(request, task_id):
    task = get_object_or_404(ExportTask, id=task_id, requester=request.user)

    if task.status != 'completed' or not task.file:
        messages.error(request, '文件尚未准备好或导出失败。')
        return redirect('export:export_list')

    file_path = os.path.join(settings.MEDIA_ROOT, task.file.name)
    if not os.path.exists(file_path):
        messages.error(request, '文件不存在。')
        return redirect('export:export_list')

    filename = os.path.basename(file_path)
    response = FileResponse(open(file_path, 'rb'))
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response


@login_required
def export_delete(request, task_id):
    task = get_object_or_404(ExportTask, id=task_id, requester=request.user)

    if request.method == 'POST':
        if task.file:
            file_path = os.path.join(settings.MEDIA_ROOT, task.file.name)
            if os.path.exists(file_path):
                os.remove(file_path)
        task.delete()
        messages.success(request, '导出任务已删除。')
        return redirect('export:export_list')

    return render(request, 'export/export_confirm_delete.html', {'task': task})
