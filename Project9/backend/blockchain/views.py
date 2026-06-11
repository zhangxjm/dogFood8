from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import Count, Q
import json

from .models import Block, Transaction, ChainNode, EvidenceOnChain, DocumentOnChain, ContractOnChain, HearingOnChain
from .serializers import (
    BlockSerializer, BlockDetailSerializer, TransactionSerializer, ChainNodeSerializer,
    EvidenceOnChainSerializer, DocumentOnChainSerializer, ContractOnChainSerializer, HearingOnChainSerializer
)
from .services import blockchain_service


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class BlockViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Block.objects.all()
    serializer_class = BlockSerializer
    pagination_class = StandardResultsSetPagination

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return BlockDetailSerializer
        return BlockSerializer

    def get_queryset(self):
        queryset = Block.objects.all().annotate(tx_count=Count('transactions')).order_by('-index')
        return queryset

    @action(detail=False, methods=['get'])
    def latest(self, request):
        latest_block = Block.objects.all().order_by('-index').first()
        if latest_block:
            serializer = BlockDetailSerializer(latest_block)
            return Response(serializer.data)
        return Response(status=status.HTTP_404_NOT_FOUND)


class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = Transaction.objects.all()
        tx_type = self.request.query_params.get('tx_type', '')
        if tx_type:
            queryset = queryset.filter(tx_type=tx_type)
        status = self.request.query_params.get('status', '')
        if status:
            queryset = queryset.filter(status=status)
        evidence_id = self.request.query_params.get('evidence_id', '')
        if evidence_id:
            queryset = queryset.filter(evidence_id=evidence_id)
        case_id = self.request.query_params.get('case_id', '')
        if case_id:
            queryset = queryset.filter(case_id=case_id)
        return queryset.order_by('-timestamp')


class ChainNodeViewSet(viewsets.ModelViewSet):
    queryset = ChainNode.objects.all()
    serializer_class = ChainNodeSerializer
    pagination_class = StandardResultsSetPagination


class BlockchainViewSet(viewsets.ViewSet):

    @action(detail=False, methods=['get'])
    def stats(self, request):
        stats = blockchain_service.get_chain_stats()
        return Response(stats)

    @action(detail=False, methods=['post'])
    def mine(self, request):
        validator = request.data.get('validator', 'system')
        block = blockchain_service.mine_block(validator)
        if block:
            return Response({
                'success': True,
                'block_height': block.index,
                'block_hash': block.hash
            })
        return Response({
            'success': False,
            'message': '没有待处理的交易'
        })

    @action(detail=False, methods=['get'])
    def validate(self, request):
        is_valid = blockchain_service.is_chain_valid()
        return Response({'is_valid': is_valid})

    @action(detail=True, methods=['get'])
    def verify_evidence(self, request, pk=None):
        is_valid, message = blockchain_service.verify_evidence_on_chain(pk)
        return Response({
            'valid': is_valid,
            'message': message
        })


class EvidenceOnChainViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = EvidenceOnChain.objects.all()
    serializer_class = EvidenceOnChainSerializer
    pagination_class = StandardResultsSetPagination


class DocumentOnChainViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DocumentOnChain.objects.all()
    serializer_class = DocumentOnChainSerializer
    pagination_class = StandardResultsSetPagination


class ContractOnChainViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ContractOnChain.objects.all()
    serializer_class = ContractOnChainSerializer
    pagination_class = StandardResultsSetPagination


class HearingOnChainViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = HearingOnChain.objects.all()
    serializer_class = HearingOnChainSerializer
    pagination_class = StandardResultsSetPagination
