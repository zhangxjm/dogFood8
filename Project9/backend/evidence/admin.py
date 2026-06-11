from django.contrib import admin
from .models import Case, Evidence, EvidenceVerificationLog, JudicialDocument, CourtHearing, ElectronicContract


@admin.register(Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ['case_number', 'case_name', 'case_type', 'status', 'plaintiff', 'defendant', 'created_at']
    list_filter = ['status', 'case_type']
    search_fields = ['case_number', 'case_name', 'plaintiff', 'defendant']
    date_hierarchy = 'created_at'


@admin.register(Evidence)
class EvidenceAdmin(admin.ModelAdmin):
    list_display = ['evidence_name', 'evidence_type', 'case', 'submitter', 'verify_status', 'on_chain', 'submit_time']
    list_filter = ['evidence_type', 'verify_status', 'on_chain']
    search_fields = ['evidence_name', 'case__case_number', 'submitter']
    date_hierarchy = 'submit_time'


@admin.register(EvidenceVerificationLog)
class EvidenceVerificationLogAdmin(admin.ModelAdmin):
    list_display = ['evidence', 'verifier', 'verify_time', 'verify_result', 'verify_method']
    list_filter = ['verify_result', 'verify_method']
    search_fields = ['evidence__evidence_name', 'verifier']
    date_hierarchy = 'verify_time'


@admin.register(JudicialDocument)
class JudicialDocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'doc_type', 'case', 'author', 'on_chain', 'created_at']
    list_filter = ['doc_type', 'on_chain']
    search_fields = ['title', 'case__case_number', 'author']
    date_hierarchy = 'created_at'


@admin.register(CourtHearing)
class CourtHearingAdmin(admin.ModelAdmin):
    list_display = ['hearing_number', 'case', 'hearing_date', 'courtroom', 'judge', 'on_chain']
    list_filter = ['on_chain', 'courtroom']
    search_fields = ['hearing_number', 'case__case_number', 'judge']
    date_hierarchy = 'hearing_date'


@admin.register(ElectronicContract)
class ElectronicContractAdmin(admin.ModelAdmin):
    list_display = ['contract_number', 'contract_name', 'party_a', 'party_b', 'status', 'on_chain', 'sign_date']
    list_filter = ['status', 'on_chain']
    search_fields = ['contract_number', 'contract_name', 'party_a', 'party_b']
    date_hierarchy = 'sign_date'
