from django.shortcuts import render


def dashboard(request):
    return render(request, 'dashboard.html')


def cases(request):
    return render(request, 'cases.html')


def evidences(request):
    return render(request, 'evidences.html')


def blockchain(request):
    return render(request, 'blockchain.html')


def graph(request):
    return render(request, 'graph.html')


def analysis(request):
    return render(request, 'analysis.html')


def verification(request):
    return render(request, 'verification.html')


def documents(request):
    return render(request, 'documents.html')


def contracts(request):
    return render(request, 'contracts.html')
