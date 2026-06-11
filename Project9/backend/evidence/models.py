from django.db import models
from django.contrib.auth.models import User
import hashlib
import datetime


class Case(models.Model):
    CASE_STATUS_CHOICES = [
        ('pending', '待受理'),
        ('processing', '审理中'),
        ('closed', '已结案'),
        ('archived', '已归档'),
    ]

    case_number = models.CharField(max_length=50, unique=True, verbose_name='案件编号')
    case_name = models.CharField(max_length=200, verbose_name='案件名称')
    case_type = models.CharField(max_length=100, verbose_name='案件类型')
    description = models.TextField(blank=True, verbose_name='案件描述')
    status = models.CharField(max_length=20, choices=CASE_STATUS_CHOICES, default='pending', verbose_name='案件状态')
    plaintiff = models.CharField(max_length=100, verbose_name='原告')
    defendant = models.CharField(max_length=100, verbose_name='被告')
    judge = models.CharField(max_length=100, blank=True, verbose_name='主审法官')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, verbose_name='创建人')

    class Meta:
        verbose_name = '案件'
        verbose_name_plural = '案件'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.case_number} - {self.case_name}'


class Evidence(models.Model):
    EVIDENCE_TYPE_CHOICES = [
        ('document', '法律文书'),
        ('audio', '庭审录音'),
        ('contract', '电子合同'),
        ('image', '图片证据'),
        ('video', '视频证据'),
        ('other', '其他证据'),
    ]

    VERIFY_STATUS_CHOICES = [
        ('unverified', '未核验'),
        ('verified', '已核验'),
        ('tampered', '已篡改'),
    ]

    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='evidences', verbose_name='所属案件')
    evidence_name = models.CharField(max_length=200, verbose_name='证据名称')
    evidence_type = models.CharField(max_length=20, choices=EVIDENCE_TYPE_CHOICES, verbose_name='证据类型')
    file = models.FileField(upload_to='evidences/%Y/%m/%d/', verbose_name='证据文件')
    file_hash = models.CharField(max_length=256, verbose_name='文件哈希值')
    file_size = models.BigIntegerField(default=0, verbose_name='文件大小')
    description = models.TextField(blank=True, verbose_name='证据描述')
    submitter = models.CharField(max_length=100, verbose_name='提交人')
    submit_time = models.DateTimeField(auto_now_add=True, verbose_name='提交时间')
    verify_status = models.CharField(max_length=20, choices=VERIFY_STATUS_CHOICES, default='unverified', verbose_name='核验状态')
    verify_time = models.DateTimeField(null=True, blank=True, verbose_name='核验时间')
    on_chain = models.BooleanField(default=False, verbose_name='是否上链')
    chain_hash = models.CharField(max_length=256, blank=True, verbose_name='链上哈希')
    chain_block = models.CharField(max_length=100, blank=True, verbose_name='区块高度')
    chain_time = models.DateTimeField(null=True, blank=True, verbose_name='上链时间')

    class Meta:
        verbose_name = '电子证据'
        verbose_name_plural = '电子证据'
        ordering = ['-submit_time']

    def __str__(self):
        return f'{self.evidence_name} ({self.get_evidence_type_display()})'

    def calculate_hash(self):
        if self.file:
            sha256_hash = hashlib.sha256()
            with self.file.open('rb') as f:
                for byte_block in iter(lambda: f.read(4096), b''):
                    sha256_hash.update(byte_block)
            return sha256_hash.hexdigest()
        return ''


class EvidenceVerificationLog(models.Model):
    evidence = models.ForeignKey(Evidence, on_delete=models.CASCADE, related_name='verification_logs', verbose_name='证据')
    verifier = models.CharField(max_length=100, verbose_name='核验人')
    verify_time = models.DateTimeField(auto_now_add=True, verbose_name='核验时间')
    verify_result = models.BooleanField(default=False, verbose_name='核验结果')
    verify_method = models.CharField(max_length=50, verbose_name='核验方式')
    original_hash = models.CharField(max_length=256, verbose_name='原始哈希')
    current_hash = models.CharField(max_length=256, verbose_name='当前哈希')
    remark = models.TextField(blank=True, verbose_name='备注')

    class Meta:
        verbose_name = '证据核验记录'
        verbose_name_plural = '证据核验记录'
        ordering = ['-verify_time']

    def __str__(self):
        return f'{self.evidence.evidence_name} - {self.verify_time}'


class JudicialDocument(models.Model):
    DOC_TYPE_CHOICES = [
        ('indictment', '起诉状'),
        ('answer', '答辩状'),
        ('evidence_list', '证据清单'),
        ('judgment', '判决书'),
        ('ruling', '裁定书'),
        ('mediation', '调解书'),
        ('other', '其他文书'),
    ]

    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='documents', verbose_name='所属案件')
    title = models.CharField(max_length=200, verbose_name='文书标题')
    doc_type = models.CharField(max_length=20, choices=DOC_TYPE_CHOICES, verbose_name='文书类型')
    content = models.TextField(verbose_name='文书内容')
    file = models.FileField(upload_to='documents/%Y/%m/%d/', null=True, blank=True, verbose_name='文书文件')
    author = models.CharField(max_length=100, verbose_name='撰写人')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')
    on_chain = models.BooleanField(default=False, verbose_name='是否上链')
    chain_hash = models.CharField(max_length=256, blank=True, verbose_name='链上哈希')

    class Meta:
        verbose_name = '法律文书'
        verbose_name_plural = '法律文书'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class CourtHearing(models.Model):
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='hearings', verbose_name='所属案件')
    hearing_number = models.CharField(max_length=50, unique=True, verbose_name='庭审编号')
    hearing_date = models.DateTimeField(verbose_name='开庭时间')
    courtroom = models.CharField(max_length=50, verbose_name='法庭')
    judge = models.CharField(max_length=100, verbose_name='主审法官')
    clerk = models.CharField(max_length=100, verbose_name='书记员')
    audio_file = models.FileField(upload_to='hearings/%Y/%m/%d/', null=True, blank=True, verbose_name='庭审录音')
    audio_hash = models.CharField(max_length=256, blank=True, verbose_name='录音哈希值')
    transcript = models.TextField(blank=True, verbose_name='庭审笔录')
    on_chain = models.BooleanField(default=False, verbose_name='是否上链')
    chain_hash = models.CharField(max_length=256, blank=True, verbose_name='链上哈希')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')

    class Meta:
        verbose_name = '庭审记录'
        verbose_name_plural = '庭审记录'
        ordering = ['-hearing_date']

    def __str__(self):
        return f'{self.hearing_number} - {self.case.case_name}'


class ElectronicContract(models.Model):
    CONTRACT_STATUS_CHOICES = [
        ('draft', '草稿'),
        ('signed', '已签署'),
        ('effective', '已生效'),
        ('terminated', '已终止'),
    ]

    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='contracts', null=True, blank=True, verbose_name='关联案件')
    contract_number = models.CharField(max_length=50, unique=True, verbose_name='合同编号')
    contract_name = models.CharField(max_length=200, verbose_name='合同名称')
    party_a = models.CharField(max_length=200, verbose_name='甲方')
    party_b = models.CharField(max_length=200, verbose_name='乙方')
    content = models.TextField(verbose_name='合同内容')
    file = models.FileField(upload_to='contracts/%Y/%m/%d/', null=True, blank=True, verbose_name='合同文件')
    sign_date = models.DateTimeField(null=True, blank=True, verbose_name='签署日期')
    effective_date = models.DateTimeField(null=True, blank=True, verbose_name='生效日期')
    status = models.CharField(max_length=20, choices=CONTRACT_STATUS_CHOICES, default='draft', verbose_name='合同状态')
    on_chain = models.BooleanField(default=False, verbose_name='是否上链')
    chain_hash = models.CharField(max_length=256, blank=True, verbose_name='链上哈希')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')

    class Meta:
        verbose_name = '电子合同'
        verbose_name_plural = '电子合同'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.contract_number} - {self.contract_name}'
