from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from .services import neo4j_service


class CaseGraphViewSet(viewsets.ViewSet):

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        try:
            stats = neo4j_service.get_graph_statistics()
            return Response(stats)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def case_graph(self, request):
        case_number = request.query_params.get('case_number', '')
        depth = int(request.query_params.get('depth', 2))
        if not case_number:
            return Response({'error': '请提供案件编号'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            graph_data = neo4j_service.get_case_graph(case_number, depth)
            return Response(graph_data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def search_person(self, request):
        keyword = request.query_params.get('keyword', '')
        if not keyword:
            return Response([])
        try:
            persons = neo4j_service.search_person(keyword)
            result = [dict(p) for p in persons]
            return Response(result)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def person_cases(self, request):
        person_name = request.query_params.get('name', '')
        if not person_name:
            return Response({'error': '请提供人员姓名'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            cases = neo4j_service.get_person_cases(person_name)
            result = [dict(c) for c in cases]
            return Response(result)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def cases(self, request):
        limit = int(request.query_params.get('limit', 50))
        try:
            cases = neo4j_service.get_all_cases(limit)
            result = [dict(c) for c in cases]
            return Response(result)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['post'])
    def sync(self, request):
        try:
            from evidence.models import Case
            cases = Case.objects.all().prefetch_related('evidences')
            neo4j_service.sync_from_db(cases)
            return Response({'success': True, 'synced_count': cases.count()})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
