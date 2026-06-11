from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q, Count
from django.utils import timezone
import hashlib

from .models import Case, Evidence, EvidenceVerificationLog, JudicialDocument, CourtHearing, ElectronicContract
from .serializers import (
    CaseSerializer, EvidenceSerializer, EvidenceVerificationLogSerializer,
    JudicialDocumentSerializer, CourtHearingSerializer, ElectronicContractSerializer,
    CaseDetailSerializer
)


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class CaseViewSet(viewsets.ModelViewSet):
    queryset = Case.objects.all()
    serializer_class = CaseSerializer
    pagination_class = StandardResultsSetPagination

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CaseDetailSerializer
        return CaseSerializer

    def get_queryset(self):
        queryset = Case.objects.all().annotate(evidence_count=Count('evidences'))
        keyword = self.request.query_params.get('keyword', '')
        if keyword:
            queryset = queryset.filter(
                Q(case_number__icontains=keyword) |
                Q(case_name__icontains=keyword) |
                Q(plaintiff__icontains=keyword) |
                Q(defendant__icontains=keyword)
            )
        case_type = self.request.query_params.get('case_type', '')
        if case_type:
            queryset = queryset.filter(case_type=case_type)
        status = self.request.query_params.get('status', '')
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    @action(detail=True, methods=['get'])
    def statistics(self, request, pk=None):
        case = self.get_object()
        data = {
            'evidence_count': case.evidences.count(),
            'document_count': case.documents.count(),
            'hearing_count': case.hearings.count(),
            'contract_count': case.contracts.count(),
            'on_chain_count': case.evidences.filter(on_chain=True).count(),
            'verified_count': case.evidences.filter(verify_status='verified').count(),
        }
        return Response(data)


class EvidenceViewSet(viewsets.ModelViewSet):
    queryset = Evidence.objects.all()
    serializer_class = EvidenceSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = Evidence.objects.all()
        case_id = self.request.query_params.get('case_id', '')
        if case_id:
            queryset = queryset.filter(case_id=case_id)
        evidence_type = self.request.query_params.get('evidence_type', '')
        if evidence_type:
            queryset = queryset.filter(evidence_type=evidence_type)
        verify_status = self.request.query_params.get('verify_status', '')
        if verify_status:
            queryset = queryset.filter(verify_status=verify_status)
        keyword = self.request.query_params.get('keyword', '')
        if keyword:
            queryset = queryset.filter(
                Q(evidence_name__icontains=keyword) |
                Q(submitter__icontains=keyword)
            )
        return queryset

    def perform_create(self, serializer):
        instance = serializer.save()
        if instance.file:
            file_hash = self._calculate_file_hash(instance.file)
            instance.file_hash = file_hash
            instance.file_size = instance.file.size
            instance.save()

    def _calculate_file_hash(self, file_obj):
        sha256_hash = hashlib.sha256()
        file_obj.seek(0)
        for chunk in file_obj.chunks():
            sha256_hash.update(chunk)
        file_obj.seek(0)
        return sha256_hash.hexdigest()

    @action(detail=True, methods=['post'])
    def verify(self, request, pk=None):
        evidence = self.get_object()
        current_hash = self._calculate_file_hash(evidence.file)
        is_valid = current_hash == evidence.file_hash

        EvidenceVerificationLog.objects.create(
            evidence=evidence,
            verifier=request.data.get('verifier', '系统自动核验'),
            verify_method='hash_comparison',
            verify_result=is_valid,
            original_hash=evidence.file_hash,
            current_hash=current_hash,
            remark=request.data.get('remark', '')
        )

        if is_valid:
            evidence.verify_status = 'verified'
        else:
            evidence.verify_status = 'tampered'
        evidence.verify_time = timezone.now()
        evidence.save()

        return Response({
            'valid': is_valid,
            'original_hash': evidence.file_hash,
            'current_hash': current_hash,
            'verify_status': evidence.verify_status
        })

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        total = Evidence.objects.count()
        on_chain = Evidence.objects.filter(on_chain=True).count()
        verified = Evidence.objects.filter(verify_status='verified').count()
        unverified = Evidence.objects.filter(verify_status='unverified').count()
        tampered = Evidence.objects.filter(verify_status='tampered').count()

        by_type = Evidence.objects.values('evidence_type').annotate(count=Count('id'))
        type_stats = {}
        for item in by_type:
            type_stats[item['evidence_type']] = item['count']

        return Response({
            'total': total,
            'on_chain': on_chain,
            'verified': verified,
            'unverified': unverified,
            'tampered': tampered,
            'by_type': type_stats,
        })


class EvidenceVerificationLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = EvidenceVerificationLog.objects.all()
    serializer_class = EvidenceVerificationLogSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = EvidenceVerificationLog.objects.all()
        evidence_id = self.request.query_params.get('evidence_id', '')
        if evidence_id:
            queryset = queryset.filter(evidence_id=evidence_id)
        return queryset


class JudicialDocumentViewSet(viewsets.ModelViewSet):
    queryset = JudicialDocument.objects.all()
    serializer_class = JudicialDocumentSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = JudicialDocument.objects.all()
        case_id = self.request.query_params.get('case_id', '')
        if case_id:
            queryset = queryset.filter(case_id=case_id)
        doc_type = self.request.query_params.get('doc_type', '')
        if doc_type:
            queryset = queryset.filter(doc_type=doc_type)
        return queryset


class CourtHearingViewSet(viewsets.ModelViewSet):
    queryset = CourtHearing.objects.all()
    serializer_class = CourtHearingSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = CourtHearing.objects.all()
        case_id = self.request.query_params.get('case_id', '')
        if case_id:
            queryset = queryset.filter(case_id=case_id)
        return queryset


class ElectronicContractViewSet(viewsets.ModelViewSet):
    queryset = ElectronicContract.objects.all()
    serializer_class = ElectronicContractSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = ElectronicContract.objects.all()
        case_id = self.request.query_params.get('case_id', '')
        if case_id:
            queryset = queryset.filter(case_id=case_id)
        status = self.request.query_params.get('status', '')
        if status:
            queryset = queryset.filter(status=status)
        keyword = self.request.query_params.get('keyword', '')
        if keyword:
            queryset = queryset.filter(
                Q(contract_number__icontains=keyword) |
                Q(contract_name__icontains=keyword) |
                Q(party_a__icontains=keyword) |
                Q(party_b__icontains=keyword)
            )
        return queryset
