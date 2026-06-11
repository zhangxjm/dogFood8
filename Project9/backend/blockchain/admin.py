from django.contrib import admin
from .models import Block, Transaction, ChainNode, EvidenceOnChain, DocumentOnChain, ContractOnChain, HearingOnChain


@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ['index', 'hash', 'previous_hash', 'validator', 'timestamp']
    search_fields = ['index', 'hash']
    date_hierarchy = 'timestamp'


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['tx_id', 'tx_type', 'status', 'sender', 'timestamp']
    list_filter = ['tx_type', 'status']
    search_fields = ['tx_id', 'sender']
    date_hierarchy = 'timestamp'


@admin.register(ChainNode)
class ChainNodeAdmin(admin.ModelAdmin):
    list_display = ['node_id', 'node_name', 'node_type', 'status', 'last_heartbeat']
    list_filter = ['status', 'node_type']
    search_fields = ['node_id', 'node_name']


@admin.register(EvidenceOnChain)
class EvidenceOnChainAdmin(admin.ModelAdmin):
    list_display = ['evidence', 'block_height', 'tx_id', 'on_chain_time', 'confirmations']
    search_fields = ['evidence__evidence_name', 'tx_id']
    date_hierarchy = 'on_chain_time'


@admin.register(DocumentOnChain)
class DocumentOnChainAdmin(admin.ModelAdmin):
    list_display = ['document', 'block_height', 'tx_id', 'on_chain_time', 'confirmations']
    search_fields = ['document__title', 'tx_id']
    date_hierarchy = 'on_chain_time'


@admin.register(ContractOnChain)
class ContractOnChainAdmin(admin.ModelAdmin):
    list_display = ['contract', 'block_height', 'tx_id', 'on_chain_time', 'confirmations']
    search_fields = ['contract__contract_name', 'tx_id']
    date_hierarchy = 'on_chain_time'


@admin.register(HearingOnChain)
class HearingOnChainAdmin(admin.ModelAdmin):
    list_display = ['hearing', 'block_height', 'tx_id', 'on_chain_time', 'confirmations']
    search_fields = ['hearing__hearing_number', 'tx_id']
    date_hierarchy = 'on_chain_time'
