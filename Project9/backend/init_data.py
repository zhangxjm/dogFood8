import os
import django
import random
from datetime import datetime, timedelta
import hashlib

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'judicial_system.settings')
django.setup()

from django.contrib.auth.models import User
from evidence.models import Case, Evidence, JudicialDocument, CourtHearing, ElectronicContract
from blockchain.models import Block, Transaction, ChainNode, EvidenceOnChain
from blockchain.services import blockchain_service


def init_data():
    print('开始初始化数据...')

    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print('创建管理员用户: admin / admin123')

    if ChainNode.objects.count() == 0:
        nodes = [
            {'node_id': 'node-001', 'node_name': '法院主节点', 'node_type': 'judicial', 'address': 'http://localhost:8545', 'public_key': 'public_key_001'},
            {'node_id': 'node-002', 'node_name': '检察院节点', 'node_type': 'procuratorate', 'address': 'http://localhost:8546', 'public_key': 'public_key_002'},
            {'node_id': 'node-003', 'node_name': '公证处节点', 'node_type': 'notary', 'address': 'http://localhost:8547', 'public_key': 'public_key_003'},
        ]
        for node_data in nodes:
            ChainNode.objects.create(**node_data)
        print(f'创建 {len(nodes)} 个联盟链节点')

    if Block.objects.count() == 0:
        blockchain_service.create_genesis_block()
        print('创建创世区块')

    if Case.objects.count() == 0:
        case_types = ['civil', 'criminal', 'administrative', 'economic', 'intellectual', 'labor', 'real_estate']
        statuses = ['pending', 'processing', 'closed', 'archived']
        judges = ['王法官', '李法官', '张法官', '周法官', '刘法官']
        plaintiffs = ['张三', '李四', '王五', '赵六', '科技有限公司', '贸易公司', '陈七', '刘八']
        defendants = ['某企业', '某网络公司', '孙九', '周十', '生产厂家', '物业公司', '吴十一', '郑十二']
        
        case_names = [
            '合同纠纷案', '知识产权侵权案', '民间借贷纠纷案', '劳动争议案',
            '房产纠纷案', '交通事故赔偿案', '商标侵权案', '建设工程合同案',
            '婚姻家庭纠纷案', '遗产继承案', '医疗损害赔偿案', '股权转让纠纷案'
        ]

        for i in range(1, 16):
            case = Case.objects.create(
                case_number=f'AJ2024{i:03d}',
                case_name=case_names[(i - 1) % len(case_names)],
                case_type=random.choice(case_types),
                description=f'这是第{i}个测试案件的描述信息，包含案件的基本情况和相关背景。',
                status=random.choice(statuses),
                plaintiff=random.choice(plaintiffs),
                defendant=random.choice(defendants),
                judge=random.choice(judges) if i > 3 else '',
                created_at=datetime.now() - timedelta(days=random.randint(1, 90)),
            )
            print(f'创建案件: {case.case_number} - {case.case_name}')

        cases = Case.objects.all()
        
        evidence_types = ['document', 'audio', 'contract', 'image', 'video', 'other']
        evidence_names = [
            '合同原件', '付款凭证', '借条原件', '劳动合同', '房产证复印件',
            '事故现场照片', '庭审录音', '证人证言', '鉴定报告', '银行流水',
            '发票原件', '验收单', '技术文档', '源代码', '商标注册证'
        ]
        submitters = ['张三', '李四', '王五', '律师', '当事人', '书记员', '法官助理']

        for i, case in enumerate(cases[:10]):
            num_evidences = random.randint(2, 5)
            for j in range(num_evidences):
                ev_idx = (i * 5 + j) % len(evidence_names)
                file_hash = hashlib.sha256(f'{case.case_number}_{evidence_names[ev_idx]}_{j}'.encode()).hexdigest()
                
                evidence = Evidence.objects.create(
                    case=case,
                    evidence_name=f'{evidence_names[ev_idx]}.pdf',
                    evidence_type=random.choice(evidence_types),
                    file_hash=file_hash,
                    file_size=random.randint(10240, 10485760),
                    description=f'{evidence_names[ev_idx]}的证据描述信息',
                    submitter=random.choice(submitters),
                    verify_status=random.choice(['unverified', 'verified', 'verified', 'verified']),
                    on_chain=random.choice([True, True, True, False]),
                    submit_time=case.created_at + timedelta(days=random.randint(1, 10)),
                )
                print(f'  - 创建证据: {evidence.evidence_name}')

                if evidence.on_chain:
                    blockchain_service.create_transaction(
                        'evidence_upload',
                        {'evidence_id': evidence.id, 'file_hash': evidence.file_hash, 'evidence_name': evidence.evidence_name},
                        evidence.submitter,
                        evidence_id=evidence.id,
                        case_id=case.id
                    )

        for i, case in enumerate(cases[:8]):
            doc_types = ['indictment', 'answer', 'evidence_list', 'judgment', 'ruling', 'mediation', 'other']
            doc_names = ['起诉状', '答辩状', '证据清单', '判决书', '裁定书', '调解书', '其他文书']
            
            doc_idx = i % len(doc_types)
            doc = JudicialDocument.objects.create(
                case=case,
                title=doc_names[doc_idx],
                doc_type=doc_types[doc_idx],
                content=f'这是{doc_names[doc_idx]}的详细内容，包含法律文书的主要条款和相关信息。',
                author=random.choice(['张律师', '李律师', '王法官', '周法官']),
                on_chain=random.choice([True, False]),
                created_at=case.created_at + timedelta(days=random.randint(2, 15)),
            )
            print(f'  - 创建文书: {doc.title}')

            if doc.on_chain:
                content_hash = hashlib.sha256(doc.content.encode()).hexdigest()
                blockchain_service.create_transaction(
                    'document_upload',
                    {'document_id': doc.id, 'content_hash': content_hash, 'title': doc.title},
                    doc.author
                )

        for i, case in enumerate(cases[:6]):
            hearing = CourtHearing.objects.create(
                case=case,
                hearing_number=f'TT2024{i+1:03d}',
                hearing_date=case.created_at + timedelta(days=random.randint(10, 30)),
                courtroom=f'第{random.randint(1, 10)}法庭',
                judge=case.judge or '王法官',
                clerk='书记员' + str(i + 1),
                audio_hash=hashlib.sha256(f'hearing_{i}'.encode()).hexdigest(),
                transcript='这是庭审笔录的内容，记录了庭审过程中的主要发言和质证情况。',
                on_chain=random.choice([True, False]),
            )
            print(f'  - 创建庭审记录: {hearing.hearing_number}')

        contract_names = [
            '软件开发服务合同', '房屋租赁合同', '货物采购合同',
            '借款合同', '咨询服务合同', '技术转让合同',
            '劳动合同', '合作协议'
        ]
        
        for i in range(1, 11):
            contract_statuses = ['draft', 'signed', 'effective', 'terminated']
            contract = ElectronicContract.objects.create(
                case=random.choice(list(cases) + [None]),
                contract_number=f'HT2024{i:03d}',
                contract_name=contract_names[(i - 1) % len(contract_names)],
                party_a=f'甲方公司{i}',
                party_b=f'乙方公司{i + 10}',
                content=f'这是{contract_names[(i - 1) % len(contract_names)]}的详细条款内容，包括双方权利义务等。',
                status=random.choice(contract_statuses),
                on_chain=random.choice([True, True, False]),
                sign_date=datetime.now() - timedelta(days=random.randint(1, 60)),
                created_at=datetime.now() - timedelta(days=random.randint(10, 90)),
            )
            print(f'创建合同: {contract.contract_number} - {contract.contract_name}')

        for _ in range(3):
            blockchain_service.mine_block('system')
            print('  - 挖出一个区块')

    print('数据初始化完成！')
    print(f'案件总数: {Case.objects.count()}')
    print(f'证据总数: {Evidence.objects.count()}')
    print(f'区块总数: {Block.objects.count()}')
    print(f'交易总数: {Transaction.objects.count()}')


if __name__ == '__main__':
    init_data()
