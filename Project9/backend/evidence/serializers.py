from rest_framework import serializers
from .models import Case, Evidence, EvidenceVerificationLog, JudicialDocument, CourtHearing, ElectronicContract


class CaseSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    evidence_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Case
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class EvidenceSerializer(serializers.ModelSerializer):
    evidence_type_display = serializers.CharField(source='get_evidence_type_display', read_only=True)
    verify_status_display = serializers.CharField(source='get_verify_status_display', read_only=True)
    case_name = serializers.CharField(source='case.case_name', read_only=True)

    class Meta:
        model = Evidence
        fields = '__all__'
        read_only_fields = ['file_hash', 'submit_time', 'file_size']


class EvidenceVerificationLogSerializer(serializers.ModelSerializer):
    evidence_name = serializers.CharField(source='evidence.evidence_name', read_only=True)

    class Meta:
        model = EvidenceVerificationLog
        fields = '__all__'
        read_only_fields = ['verify_time']


class JudicialDocumentSerializer(serializers.ModelSerializer):
    doc_type_display = serializers.CharField(source='get_doc_type_display', read_only=True)
    case_name = serializers.CharField(source='case.case_name', read_only=True)

    class Meta:
        model = JudicialDocument
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class CourtHearingSerializer(serializers.ModelSerializer):
    case_name = serializers.CharField(source='case.case_name', read_only=True)

    class Meta:
        model = CourtHearing
        fields = '__all__'
        read_only_fields = ['created_at']


class ElectronicContractSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    case_name = serializers.CharField(source='case.case_name', read_only=True)

    class Meta:
        model = ElectronicContract
        fields = '__all__'
        read_only_fields = ['created_at']


class CaseDetailSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    evidences = EvidenceSerializer(many=True, read_only=True)
    documents = JudicialDocumentSerializer(many=True, read_only=True)
    hearings = CourtHearingSerializer(many=True, read_only=True)
    contracts = ElectronicContractSerializer(many=True, read_only=True)

    class Meta:
        model = Case
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']
