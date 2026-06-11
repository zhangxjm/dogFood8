import hashlib
import json
import uuid
from time import time
from django.utils import timezone
from .models import Block, Transaction, ChainNode, EvidenceOnChain, DocumentOnChain, ContractOnChain, HearingOnChain


class BlockchainService:
    def __init__(self):
        self.difficulty = 4

    def get_latest_block(self):
        try:
            return Block.objects.latest('index')
        except Block.DoesNotExist:
            return self.create_genesis_block()

    def create_genesis_block(self):
        genesis_block = Block.objects.create(
            index=0,
            previous_hash='0',
            data=json.dumps({'type': 'genesis', 'message': '司法区块链创世区块'}),
            nonce=0,
            hash='',
            validator='system'
        )
        genesis_block.hash = self._calculate_block_hash(genesis_block)
        genesis_block.save()
        return genesis_block

    def _calculate_block_hash(self, block):
        return Block.calculate_hash(
            block.index,
            block.previous_hash,
            block.timestamp.timestamp() if isinstance(block.timestamp, timezone.datetime) else time(),
            block.data,
            block.nonce
        )

    def proof_of_work(self, block):
        block.nonce = 0
        computed_hash = self._calculate_block_hash(block)
        while not computed_hash.startswith('0' * self.difficulty):
            block.nonce += 1
            computed_hash = self._calculate_block_hash(block)
        return computed_hash

    def create_transaction(self, tx_type, data, sender, evidence_id=None, case_id=None):
        tx_id = hashlib.sha256(f'{tx_type}{data}{sender}{time()}'.encode()).hexdigest()
        transaction = Transaction.objects.create(
            tx_id=tx_id,
            tx_type=tx_type,
            data=json.dumps(data, ensure_ascii=False),
            sender=sender,
            status='pending',
            evidence_id=evidence_id,
            case_id=case_id
        )
        return transaction

    def mine_block(self, validator='system'):
        pending_txs = Transaction.objects.filter(status='pending')
        if not pending_txs.exists():
            return None

        latest_block = self.get_latest_block()
        new_block = Block(
            index=latest_block.index + 1,
            previous_hash=latest_block.hash,
            data=json.dumps([tx.tx_id for tx in pending_txs]),
            nonce=0,
            validator=validator
        )

        new_block.hash = self.proof_of_work(new_block)
        new_block.save()

        pending_txs.update(status='confirmed', block=new_block)

        self._process_chain_transactions(pending_txs, new_block)

        return new_block

    def _process_chain_transactions(self, transactions, block):
        for tx in transactions:
            tx_data = json.loads(tx.data)
            if tx.tx_type == 'evidence_upload' and tx.evidence_id:
                try:
                    from evidence.models import Evidence
                    evidence = Evidence.objects.get(id=tx.evidence_id)
                    evidence.on_chain = True
                    evidence.chain_hash = tx.tx_id
                    evidence.chain_block = str(block.index)
                    evidence.chain_time = timezone.now()
                    evidence.save()

                    EvidenceOnChain.objects.create(
                        evidence=evidence,
                        tx_id=tx.tx_id,
                        block_height=block.index,
                        block_hash=block.hash,
                        previous_hash=block.previous_hash,
                        data_hash=tx_data.get('file_hash', ''),
                        validator_node=block.validator,
                        confirmations=1
                    )
                except Exception as e:
                    print(f'Error processing evidence chain: {e}')

            elif tx.tx_type == 'document_upload':
                try:
                    doc_id = tx_data.get('document_id')
                    if doc_id:
                        from evidence.models import JudicialDocument
                        doc = JudicialDocument.objects.get(id=doc_id)
                        doc.on_chain = True
                        doc.chain_hash = tx.tx_id
                        doc.save()

                        DocumentOnChain.objects.create(
                            document=doc,
                            tx_id=tx.tx_id,
                            block_height=block.index,
                            block_hash=block.hash,
                            data_hash=tx_data.get('content_hash', ''),
                            confirmations=1
                        )
                except Exception as e:
                    print(f'Error processing document chain: {e}')

            elif tx.tx_type == 'contract_sign':
                try:
                    contract_id = tx_data.get('contract_id')
                    if contract_id:
                        from evidence.models import ElectronicContract
                        contract = ElectronicContract.objects.get(id=contract_id)
                        contract.on_chain = True
                        contract.chain_hash = tx.tx_id
                        contract.save()

                        ContractOnChain.objects.create(
                            contract=contract,
                            tx_id=tx.tx_id,
                            block_height=block.index,
                            block_hash=block.hash,
                            data_hash=tx_data.get('content_hash', ''),
                            confirmations=1
                        )
                except Exception as e:
                    print(f'Error processing contract chain: {e}')

            elif tx.tx_type == 'hearing_record':
                try:
                    hearing_id = tx_data.get('hearing_id')
                    if hearing_id:
                        from evidence.models import CourtHearing
                        hearing = CourtHearing.objects.get(id=hearing_id)
                        hearing.on_chain = True
                        hearing.chain_hash = tx.tx_id
                        hearing.save()

                        HearingOnChain.objects.create(
                            hearing=hearing,
                            tx_id=tx.tx_id,
                            block_height=block.index,
                            block_hash=block.hash,
                            data_hash=tx_data.get('audio_hash', ''),
                            confirmations=1
                        )
                except Exception as e:
                    print(f'Error processing hearing chain: {e}')

    def is_chain_valid(self):
        blocks = Block.objects.all().order_by('index')
        for i in range(1, len(blocks)):
            current = blocks[i]
            previous = blocks[i - 1]

            if current.previous_hash != previous.hash:
                return False

            if current.hash != self._calculate_block_hash(current):
                return False

            if not current.hash.startswith('0' * self.difficulty):
                return False

        return True

    def verify_evidence_on_chain(self, evidence_id):
        try:
            chain_record = EvidenceOnChain.objects.get(evidence_id=evidence_id)
            block = Block.objects.get(index=chain_record.block_height)

            txs = json.loads(block.data)
            if chain_record.tx_id not in txs:
                return False, '交易不在区块中'

            if block.hash != self._calculate_block_hash(block):
                return False, '区块哈希无效'

            confirmations = Block.objects.filter(index__gt=chain_record.block_height).count()
            chain_record.confirmations = confirmations
            chain_record.save()

            return True, f'已确认 {confirmations} 次'
        except EvidenceOnChain.DoesNotExist:
            return False, '证据未上链'

    def get_chain_stats(self):
        return {
            'block_count': Block.objects.count(),
            'tx_count': Transaction.objects.count(),
            'pending_tx_count': Transaction.objects.filter(status='pending').count(),
            'confirmed_tx_count': Transaction.objects.filter(status='confirmed').count(),
            'node_count': ChainNode.objects.filter(status='active').count(),
            'evidence_on_chain': EvidenceOnChain.objects.count(),
            'is_valid': self.is_chain_valid(),
        }


blockchain_service = BlockchainService()
