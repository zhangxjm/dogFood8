from django.db import models
import hashlib
import json
from time import time
from django.utils import timezone


class Block(models.Model):
    index = models.IntegerField(verbose_name='区块高度')
    previous_hash = models.CharField(max_length=256, verbose_name='前一区块哈希')
    timestamp = models.DateTimeField(auto_now_add=True, verbose_name='时间戳')
    data = models.TextField(verbose_name='区块数据')
    nonce = models.IntegerField(default=0, verbose_name='随机数')
    hash = models.CharField(max_length=256, verbose_name='区块哈希')
    validator = models.CharField(max_length=100, default='system', verbose_name='验证节点')

    class Meta:
        verbose_name = '区块'
        verbose_name_plural = '区块'
        ordering = ['index']

    def __str__(self):
        return f'区块 #{self.index} - {self.hash[:16]}...'

    @classmethod
    def calculate_hash(cls, index, previous_hash, timestamp, data, nonce):
        block_string = json.dumps({
            'index': index,
            'previous_hash': previous_hash,
            'timestamp': timestamp,
            'data': data,
            'nonce': nonce
        }, sort_keys=True).encode()
        return hashlib.sha256(block_string).hexdigest()


class Transaction(models.Model):
    TX_TYPE_CHOICES = [
        ('evidence_upload', '证据上传'),
        ('evidence_verify', '证据核验'),
        ('document_upload', '文书存证'),
        ('hearing_record', '庭审记录'),
        ('contract_sign', '合同签署'),
        ('case_create', '案件创建'),
    ]

    TX_STATUS_CHOICES = [
        ('pending', '待打包'),
        ('confirmed', '已确认'),
        ('failed', '失败'),
    ]

    tx_id = models.CharField(max_length=256, unique=True, verbose_name='交易ID')
    tx_type = models.CharField(max_length=50, choices=TX_TYPE_CHOICES, verbose_name='交易类型')
    block = models.ForeignKey(Block, on_delete=models.SET_NULL, null=True, blank=True, related_name='transactions', verbose_name='所属区块')
    data = models.TextField(verbose_name='交易数据')
    sender = models.CharField(max_length=100, verbose_name='发送方')
    status = models.CharField(max_length=20, choices=TX_STATUS_CHOICES, default='pending', verbose_name='交易状态')
    timestamp = models.DateTimeField(auto_now_add=True, verbose_name='时间戳')
    evidence_id = models.IntegerField(null=True, blank=True, verbose_name='关联证据ID')
    case_id = models.IntegerField(null=True, blank=True, verbose_name='关联案件ID')

    class Meta:
        verbose_name = '交易'
        verbose_name_plural = '交易'
        ordering = ['-timestamp']

    def __str__(self):
        return f'{self.tx_id[:16]}... - {self.get_tx_type_display()}'


class ChainNode(models.Model):
    NODE_STATUS_CHOICES = [
        ('active', '活跃'),
        ('inactive', '离线'),
        ('maintenance', '维护中'),
    ]

    node_id = models.CharField(max_length=50, unique=True, verbose_name='节点ID')
    node_name = models.CharField(max_length=100, verbose_name='节点名称')
    node_type = models.CharField(max_length=50, verbose_name='节点类型')
    address = models.CharField(max_length=200, verbose_name='节点地址')
    status = models.CharField(max_length=20, choices=NODE_STATUS_CHOICES, default='active', verbose_name='节点状态')
    public_key = models.TextField(verbose_name='公钥')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    last_heartbeat = models.DateTimeField(auto_now=True, verbose_name='最后心跳')

    class Meta:
        verbose_name = '联盟链节点'
        verbose_name_plural = '联盟链节点'

    def __str__(self):
        return f'{self.node_name} ({self.node_id})'


class EvidenceOnChain(models.Model):
    evidence = models.OneToOneField('evidence.Evidence', on_delete=models.CASCADE, related_name='chain_record', verbose_name='证据')
    tx_id = models.CharField(max_length=256, verbose_name='交易ID')
    block_height = models.IntegerField(verbose_name='区块高度')
    block_hash = models.CharField(max_length=256, verbose_name='区块哈希')
    previous_hash = models.CharField(max_length=256, verbose_name='前一区块哈希')
    on_chain_time = models.DateTimeField(auto_now_add=True, verbose_name='上链时间')
    data_hash = models.CharField(max_length=256, verbose_name='数据哈希')
    validator_node = models.CharField(max_length=100, verbose_name='验证节点')
    confirmations = models.IntegerField(default=0, verbose_name='确认数')

    class Meta:
        verbose_name = '证据上链记录'
        verbose_name_plural = '证据上链记录'
        ordering = ['-on_chain_time']

    def __str__(self):
        return f'{self.evidence.evidence_name} - 区块{self.block_height}'


class DocumentOnChain(models.Model):
    document = models.OneToOneField('evidence.JudicialDocument', on_delete=models.CASCADE, related_name='chain_record', verbose_name='文书')
    tx_id = models.CharField(max_length=256, verbose_name='交易ID')
    block_height = models.IntegerField(verbose_name='区块高度')
    block_hash = models.CharField(max_length=256, verbose_name='区块哈希')
    on_chain_time = models.DateTimeField(auto_now_add=True, verbose_name='上链时间')
    data_hash = models.CharField(max_length=256, verbose_name='数据哈希')
    confirmations = models.IntegerField(default=0, verbose_name='确认数')

    class Meta:
        verbose_name = '文书上链记录'
        verbose_name_plural = '文书上链记录'
        ordering = ['-on_chain_time']

    def __str__(self):
        return f'{self.document.title} - 区块{self.block_height}'


class ContractOnChain(models.Model):
    contract = models.OneToOneField('evidence.ElectronicContract', on_delete=models.CASCADE, related_name='chain_record', verbose_name='合同')
    tx_id = models.CharField(max_length=256, verbose_name='交易ID')
    block_height = models.IntegerField(verbose_name='区块高度')
    block_hash = models.CharField(max_length=256, verbose_name='区块哈希')
    on_chain_time = models.DateTimeField(auto_now_add=True, verbose_name='上链时间')
    data_hash = models.CharField(max_length=256, verbose_name='数据哈希')
    confirmations = models.IntegerField(default=0, verbose_name='确认数')

    class Meta:
        verbose_name = '合同上链记录'
        verbose_name_plural = '合同上链记录'
        ordering = ['-on_chain_time']

    def __str__(self):
        return f'{self.contract.contract_name} - 区块{self.block_height}'


class HearingOnChain(models.Model):
    hearing = models.OneToOneField('evidence.CourtHearing', on_delete=models.CASCADE, related_name='chain_record', verbose_name='庭审')
    tx_id = models.CharField(max_length=256, verbose_name='交易ID')
    block_height = models.IntegerField(verbose_name='区块高度')
    block_hash = models.CharField(max_length=256, verbose_name='区块哈希')
    on_chain_time = models.DateTimeField(auto_now_add=True, verbose_name='上链时间')
    data_hash = models.CharField(max_length=256, verbose_name='数据哈希')
    confirmations = models.IntegerField(default=0, verbose_name='确认数')

    class Meta:
        verbose_name = '庭审上链记录'
        verbose_name_plural = '庭审上链记录'
        ordering = ['-on_chain_time']

    def __str__(self):
        return f'{self.hearing.hearing_number} - 区块{self.block_height}'
