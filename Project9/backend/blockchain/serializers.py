from rest_framework import serializers
from .models import Block, Transaction, ChainNode, EvidenceOnChain, DocumentOnChain, ContractOnChain, HearingOnChain


class BlockSerializer(serializers.ModelSerializer):
    tx_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Block
        fields = '__all__'


class BlockDetailSerializer(serializers.ModelSerializer):
    transactions = serializers.SerializerMethodField()

    class Meta:
        model = Block
        fields = '__all__'

    def get_transactions(self, obj):
        txs = Transaction.objects.filter(block=obj)
        return TransactionSerializer(txs, many=True).data


class TransactionSerializer(serializers.ModelSerializer):
    tx_type_display = serializers.CharField(source='get_tx_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Transaction
        fields = '__all__'


class ChainNodeSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = ChainNode
        fields = '__all__'


class EvidenceOnChainSerializer(serializers.ModelSerializer):
    evidence_name = serializers.CharField(source='evidence.evidence_name', read_only=True)

    class Meta:
        model = EvidenceOnChain
        fields = '__all__'


class DocumentOnChainSerializer(serializers.ModelSerializer):
    document_title = serializers.CharField(source='document.title', read_only=True)

    class Meta:
        model = DocumentOnChain
        fields = '__all__'


class ContractOnChainSerializer(serializers.ModelSerializer):
    contract_name = serializers.CharField(source='contract.contract_name', read_only=True)

    class Meta:
        model = ContractOnChain
        fields = '__all__'


class HearingOnChainSerializer(serializers.ModelSerializer):
    hearing_number = serializers.CharField(source='hearing.hearing_number', read_only=True)

    class Meta:
        model = HearingOnChain
        fields = '__all__'
