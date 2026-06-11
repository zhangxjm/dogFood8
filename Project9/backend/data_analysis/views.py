from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .services import data_analysis_service


class DataAnalysisViewSet(viewsets.ViewSet):

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        try:
            data = data_analysis_service.get_dashboard_data()
            return Response(data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def case_trend(self, request):
        months = int(request.query_params.get('months', 12))
        try:
            data = data_analysis_service.get_case_type_trend(months)
            return Response(data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def verification_rate(self, request):
        try:
            data = data_analysis_service.get_verification_rate()
            return Response(data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def blockchain_stats(self, request):
        try:
            data = data_analysis_service.get_blockchain_stats()
            return Response(data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['post'])
    def clean_data(self, request):
        data_type = request.data.get('data_type', 'all')
        try:
            result = data_analysis_service.clean_data(data_type)
            return Response(result)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
