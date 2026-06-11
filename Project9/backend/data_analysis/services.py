import json
from datetime import datetime, timedelta
from django.conf import settings
from django.db.models import Count, Q
from django.utils import timezone

try:
    from pyspark.sql import SparkSession
    from pyspark.sql.functions import col, count, sum as spark_sum, avg, month, year, to_date, when
    from pyspark.sql.types import StructType, StructField, StringType, IntegerType, DateType, LongType
    HAS_SPARK = True
except ImportError:
    HAS_SPARK = False


class SparkService:
    def __init__(self):
        self.spark = None
        if HAS_SPARK:
            try:
                config = settings.SPARK_CONFIG
                self.spark = SparkSession.builder \
                    .appName(config['app_name']) \
                    .master(config['master']) \
                    .config("spark.driver.host", "127.0.0.1") \
                    .config("spark.driver.bindAddress", "127.0.0.1") \
                    .getOrCreate()
            except Exception as e:
                print(f'Spark initialization failed: {e}')
                self.spark = None

    def get_spark(self):
        return self.spark

    def close(self):
        if self.spark:
            self.spark.stop()

    def analyze_case_distribution(self, cases_data):
        if not self.spark or not HAS_SPARK:
            return self._fallback_case_distribution(cases_data)

        schema = StructType([
            StructField("id", IntegerType(), True),
            StructField("case_number", StringType(), True),
            StructField("case_name", StringType(), True),
            StructField("case_type", StringType(), True),
            StructField("status", StringType(), True),
            StructField("plaintiff", StringType(), True),
            StructField("defendant", StringType(), True),
            StructField("created_at", StringType(), True),
        ])

        df = self.spark.createDataFrame(cases_data, schema)

        by_type = df.groupBy("case_type").agg(count("*").alias("count")).collect()
        by_status = df.groupBy("status").agg(count("*").alias("count")).collect()
        by_month = df.withColumn("month", month(to_date(col("created_at")))) \
            .groupBy("month").agg(count("*").alias("count")).orderBy("month").collect()

        return {
            'by_type': {row['case_type']: row['count'] for row in by_type},
            'by_status': {row['status']: row['count'] for row in by_status},
            'by_month': {row['month']: row['count'] for row in by_month},
            'total': df.count(),
        }

    def _fallback_case_distribution(self, cases_data):
        by_type = {}
        by_status = {}
        by_month = {}

        for case in cases_data:
            case_type = case.get('case_type', 'unknown')
            status = case.get('status', 'unknown')
            created_at = case.get('created_at', '')

            by_type[case_type] = by_type.get(case_type, 0) + 1
            by_status[status] = by_status.get(status, 0) + 1

            if created_at:
                try:
                    month = int(created_at.split('-')[1])
                    by_month[month] = by_month.get(month, 0) + 1
                except:
                    pass

        return {
            'by_type': by_type,
            'by_status': by_status,
            'by_month': by_month,
            'total': len(cases_data),
        }

    def analyze_evidence_statistics(self, evidences_data):
        if not self.spark or not HAS_SPARK:
            return self._fallback_evidence_stats(evidences_data)

        schema = StructType([
            StructField("id", IntegerType(), True),
            StructField("evidence_name", StringType(), True),
            StructField("evidence_type", StringType(), True),
            StructField("verify_status", StringType(), True),
            StructField("on_chain", StringType(), True),
            StructField("file_size", LongType(), True),
            StructField("submit_time", StringType(), True),
        ])

        df = self.spark.createDataFrame(evidences_data, schema)

        by_type = df.groupBy("evidence_type").agg(count("*").alias("count")).collect()
        by_verify_status = df.groupBy("verify_status").agg(count("*").alias("count")).collect()
        on_chain_count = df.filter(col("on_chain") == True).count()
        total_size = df.agg(spark_sum("file_size").alias("total_size")).collect()[0]['total_size'] or 0
        avg_size = df.agg(avg("file_size").alias("avg_size")).collect()[0]['avg_size'] or 0

        return {
            'by_type': {row['evidence_type']: row['count'] for row in by_type},
            'by_verify_status': {row['verify_status']: row['count'] for row in by_verify_status},
            'on_chain_count': on_chain_count,
            'total_file_size': total_size,
            'avg_file_size': avg_size,
            'total': df.count(),
        }

    def _fallback_evidence_stats(self, evidences_data):
        by_type = {}
        by_verify_status = {}
        on_chain_count = 0
        total_size = 0

        for ev in evidences_data:
            ev_type = ev.get('evidence_type', 'unknown')
            verify_status = ev.get('verify_status', 'unknown')

            by_type[ev_type] = by_type.get(ev_type, 0) + 1
            by_verify_status[verify_status] = by_verify_status.get(verify_status, 0) + 1

            if ev.get('on_chain'):
                on_chain_count += 1
            total_size += ev.get('file_size', 0)

        avg_size = total_size / len(evidences_data) if evidences_data else 0

        return {
            'by_type': by_type,
            'by_verify_status': by_verify_status,
            'on_chain_count': on_chain_count,
            'total_file_size': total_size,
            'avg_file_size': avg_size,
            'total': len(evidences_data),
        }


_spark_service = None

def get_spark_service():
    global _spark_service
    if _spark_service is None:
        _spark_service = SparkService()
    return _spark_service



class DataAnalysisService:

    def get_dashboard_data(self):
        from evidence.models import Case, Evidence, JudicialDocument, CourtHearing, ElectronicContract
        from blockchain.models import Block, Transaction

        thirty_days_ago = timezone.now() - timedelta(days=30)

        cases = Case.objects.all()
        evidences = Evidence.objects.all()
        documents = JudicialDocument.objects.all()
        hearings = CourtHearing.objects.all()
        contracts = ElectronicContract.objects.all()
        blocks = Block.objects.all()
        transactions = Transaction.objects.all()

        cases_data = list(cases.values(
            'id', 'case_number', 'case_name', 'case_type', 'status',
            'plaintiff', 'defendant', 'created_at'
        ))
        for c in cases_data:
            c['created_at'] = c['created_at'].strftime('%Y-%m-%d') if c['created_at'] else ''

        evidences_data = list(evidences.values(
            'id', 'evidence_name', 'evidence_type', 'verify_status',
            'on_chain', 'file_size', 'submit_time'
        ))
        for e in evidences_data:
            e['submit_time'] = e['submit_time'].strftime('%Y-%m-%d') if e['submit_time'] else ''

        spark_svc = get_spark_service()
        spark_analysis = spark_svc.analyze_case_distribution(cases_data)
        evidence_stats = spark_svc.analyze_evidence_statistics(evidences_data)

        recent_cases = list(cases.order_by('-created_at')[:10].values(
            'id', 'case_number', 'case_name', 'case_type', 'status', 'created_at'
        ))

        recent_transactions = list(transactions.order_by('-timestamp')[:10].values(
            'id', 'tx_id', 'tx_type', 'status', 'timestamp'
        ))

        return {
            'overview': {
                'total_cases': cases.count(),
                'total_evidences': evidences.count(),
                'total_documents': documents.count(),
                'total_hearings': hearings.count(),
                'total_contracts': contracts.count(),
                'total_blocks': blocks.count(),
                'total_transactions': transactions.count(),
                'on_chain_evidences': evidences.filter(on_chain=True).count(),
                'verified_evidences': evidences.filter(verify_status='verified').count(),
            },
            'case_distribution': spark_analysis,
            'evidence_statistics': evidence_stats,
            'recent_cases': recent_cases,
            'recent_transactions': recent_transactions,
        }

    def get_case_type_trend(self, months=12):
        from evidence.models import Case
        end_date = timezone.now()
        start_date = end_date - timedelta(days=months * 30)

        cases = Case.objects.filter(created_at__gte=start_date)

        case_types = cases.values_list('case_type', flat=True).distinct()

        trend_data = {}
        for case_type in case_types:
            type_cases = cases.filter(case_type=case_type)
            monthly_data = {}
            for i in range(months):
                month_start = end_date - timedelta(days=(months - i) * 30)
                month_end = end_date - timedelta(days=(months - i - 1) * 30)
                count = type_cases.filter(created_at__gte=month_start, created_at__lt=month_end).count()
                monthly_data[i + 1] = count
            trend_data[case_type] = monthly_data

        return trend_data

    def get_verification_rate(self):
        from evidence.models import Evidence

        total = Evidence.objects.count()
        verified = Evidence.objects.filter(verify_status='verified').count()
        unverified = Evidence.objects.filter(verify_status='unverified').count()
        tampered = Evidence.objects.filter(verify_status='tampered').count()

        return {
            'total': total,
            'verified': verified,
            'unverified': unverified,
            'tampered': tampered,
            'verify_rate': round(verified / total * 100, 2) if total > 0 else 0,
            'tamper_rate': round(tampered / total * 100, 2) if total > 0 else 0,
        }

    def get_blockchain_stats(self):
        from blockchain.models import Block, Transaction
        from blockchain.services import blockchain_service

        blocks = Block.objects.all()
        transactions = Transaction.objects.all()

        tx_by_type = transactions.values('tx_type').annotate(count=Count('id'))
        tx_type_stats = {item['tx_type']: item['count'] for item in tx_by_type}

        return {
            'block_count': blocks.count(),
            'transaction_count': transactions.count(),
            'pending_transactions': transactions.filter(status='pending').count(),
            'confirmed_transactions': transactions.filter(status='confirmed').count(),
            'transactions_by_type': tx_type_stats,
            'is_chain_valid': blockchain_service.is_chain_valid(),
            'avg_txs_per_block': round(transactions.count() / blocks.count(), 2) if blocks.count() > 0 else 0,
        }

    def clean_data(self, data_type='all'):
        cleaned_count = 0
        if data_type in ['all', 'evidence']:
            from evidence.models import Evidence
            invalid_evidences = Evidence.objects.filter(file_hash='')
            cleaned_count += invalid_evidences.count()
            invalid_evidences.delete()

        if data_type in ['all', 'transaction']:
            from blockchain.models import Transaction
            failed_txs = Transaction.objects.filter(status='failed')
            cleaned_count += failed_txs.count()
            failed_txs.delete()

        return {
            'cleaned_count': cleaned_count,
            'data_type': data_type,
            'message': '数据清洗完成'
        }


data_analysis_service = DataAnalysisService()
