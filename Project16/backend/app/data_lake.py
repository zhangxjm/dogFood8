import os
import sys
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import logging
import json
import tempfile

logger = logging.getLogger(__name__)

DASK_AVAILABLE = False
ICEBERG_AVAILABLE = False

try:
    import dask
    import dask.dataframe as dd
    from dask.distributed import Client, LocalCluster, as_completed

    DASK_AVAILABLE = True
except ImportError:
    logger.warning("Dask not available, will use fallback pandas-based computation")

try:
    import pyarrow as pa
    import pyarrow.parquet as pq

    ICEBERG_AVAILABLE = True
except ImportError:
    logger.warning("PyArrow not available, iceberg storage will use fallback")


class DaskEngine:
    def __init__(self, data_dir: Optional[str] = None):
        self.data_dir = data_dir or os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            "data_lake"
        )
        os.makedirs(self.data_dir, exist_ok=True)

        self.client = None
        self.cluster = None
        if DASK_AVAILABLE:
            try:
                self.cluster = LocalCluster(
                    n_workers=2,
                    threads_per_worker=2,
                    memory_limit="2GB",
                    processes=True,
                    dashboard_address=":8787",
                )
                self.client = Client(self.cluster)
                logger.info(f"Dask cluster started: {self.cluster}")
            except Exception as e:
                logger.warning(f"Dask cluster failed to start: {e}, using fallback")
                self.client = None

    def shutdown(self):
        if self.client:
            try:
                self.client.close()
            except Exception:
                pass
        if self.cluster:
            try:
                self.cluster.close()
            except Exception:
                pass

    def compute_resources_aggregation(self, resources_df: pd.DataFrame) -> Dict[str, Any]:
        start = datetime.now()
        try:
            if resources_df.empty:
                return {
                    "total": 0,
                    "by_type": {},
                    "by_status": {},
                    "avg_capacity": 0,
                    "compute_engine": "pandas_fallback",
                    "compute_ms": 0,
                }

            if self.client is not None and DASK_AVAILABLE and len(resources_df) >= 100:
                ddf = dd.from_pandas(resources_df, npartitions=2)
                by_type = ddf.groupby("type").size().compute().to_dict()
                by_status = ddf.groupby("status").size().compute().to_dict()
                avg_cap = float(ddf["capacity"].fillna(0).mean().compute() or 0)
                engine = "dask"
            else:
                by_type = resources_df.groupby("type").size().to_dict()
                by_status = resources_df.groupby("status").size().to_dict()
                avg_cap = float(resources_df["capacity"].fillna(0).mean() or 0)
                engine = "pandas"

            duration = int((datetime.now() - start).total_seconds() * 1000)
            return {
                "total": len(resources_df),
                "by_type": by_type,
                "by_status": by_status,
                "avg_capacity": round(avg_cap, 2),
                "compute_engine": engine,
                "compute_ms": duration,
            }
        except Exception as e:
            logger.error(f"Aggregation error: {e}")
            return {
                "total": len(resources_df),
                "error": str(e),
                "compute_engine": "error",
                "compute_ms": 0,
            }

    def compute_incident_analysis(self, incidents_df: pd.DataFrame) -> Dict[str, Any]:
        start = datetime.now()
        try:
            if incidents_df.empty:
                return {
                    "total": 0,
                    "compute_engine": "pandas_fallback",
                    "by_type": {},
                    "by_level": {},
                    "by_status": {},
                    "avg_casualties": 0,
                    "peak_hour": None,
                    "compute_ms": 0,
                }

            incidents_df = incidents_df.copy()
            incidents_df["created_at"] = pd.to_datetime(incidents_df["created_at"])
            incidents_df["hour"] = incidents_df["created_at"].dt.hour

            use_dask = self.client is not None and DASK_AVAILABLE and len(incidents_df) >= 500

            if use_dask:
                ddf = dd.from_pandas(incidents_df, npartitions=2)
                by_type = ddf.groupby("type").size().compute().to_dict()
                by_level = ddf.groupby("level").size().compute().to_dict()
                by_status = ddf.groupby("status").size().compute().to_dict()
                avg_cas = float(ddf["casualties"].fillna(0).mean().compute() or 0)
                peak_hour = int(ddf.groupby("hour").size().compute().idxmax())
                engine = "dask"
            else:
                by_type = incidents_df.groupby("type").size().to_dict()
                by_level = incidents_df.groupby("level").size().to_dict()
                by_status = incidents_df.groupby("status").size().to_dict()
                avg_cas = float(incidents_df["casualties"].fillna(0).mean() or 0)
                peak_hour_counts = incidents_df.groupby("hour").size()
                peak_hour = int(peak_hour_counts.idxmax()) if not peak_hour_counts.empty else 0
                engine = "pandas"

            duration = int((datetime.now() - start).total_seconds() * 1000)
            return {
                "total": len(incidents_df),
                "compute_engine": engine,
                "by_type": by_type,
                "by_level": by_level,
                "by_status": by_status,
                "avg_casualties": round(avg_cas, 2),
                "peak_hour": f"{peak_hour:02d}:00",
                "compute_ms": duration,
            }
        except Exception as e:
            logger.error(f"Incident analysis error: {e}")
            return {
                "total": len(incidents_df),
                "error": str(e),
                "compute_engine": "error",
                "compute_ms": 0,
            }

    def predictive_analysis(self, incidents_df: pd.DataFrame, days: int = 30) -> Dict[str, Any]:
        start = datetime.now()
        try:
            if incidents_df.empty:
                return {
                    "predicted_daily_avg": 0,
                    "predicted_weekly_total": 0,
                    "high_risk_types": [],
                    "confidence": 0,
                    "compute_ms": 0,
                }

            incidents_df = incidents_df.copy()
            incidents_df["created_at"] = pd.to_datetime(incidents_df["created_at"])
            incidents_df["date"] = incidents_df["created_at"].dt.date
            daily_counts = incidents_df.groupby("date").size()

            if len(daily_counts) < 3:
                daily_avg = daily_counts.mean() if not daily_counts.empty else 1.0
            else:
                use_dask = self.client is not None and DASK_AVAILABLE and len(daily_counts) >= 30
                if use_dask:
                    s = pd.Series(daily_counts.values, index=daily_counts.index)
                    daily_avg = s.rolling(window=7, min_periods=1).mean().iloc[-1]
                    engine = "dask_rolling"
                else:
                    daily_avg = daily_counts.rolling(window=7, min_periods=1).mean().iloc[-1]
                    engine = "pandas_rolling"

            weekly_pred = int(round(daily_avg * 7))
            daily_avg = round(float(daily_avg), 2)

            type_counts = incidents_df.groupby("type").size()
            high_risk = []
            if not type_counts.empty:
                threshold = type_counts.quantile(0.7) if len(type_counts) >= 4 else type_counts.mean()
                for t, cnt in type_counts.items():
                    if cnt >= threshold:
                        high_risk.append({
                            "type": t,
                            "count": int(cnt),
                            "risk_level": "high" if cnt >= threshold * 1.5 else "medium",
                        })

            confidence = min(0.95, 0.5 + (len(daily_counts) / 60)) if not daily_counts.empty else 0.3

            duration = int((datetime.now() - start).total_seconds() * 1000)
            return {
                "predicted_daily_avg": daily_avg,
                "predicted_weekly_total": weekly_pred,
                "predicted_monthly_total": int(round(daily_avg * 30)),
                "high_risk_types": high_risk,
                "confidence": round(confidence, 2),
                "analysis_window_days": days,
                "compute_ms": duration,
            }
        except Exception as e:
            logger.error(f"Predictive analysis error: {e}")
            return {
                "predicted_daily_avg": 0,
                "predicted_weekly_total": 0,
                "high_risk_types": [],
                "confidence": 0,
                "error": str(e),
                "compute_ms": 0,
            }


class IcebergDataLake:
    def __init__(self, base_dir: Optional[str] = None):
        self.base_dir = base_dir or os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            "data_lake",
            "warehouse"
        )
        self.warehouse_dir = self.base_dir
        self.metadata_dir = os.path.join(self.warehouse_dir, "metadata")
        for d in [self.warehouse_dir, self.metadata_dir]:
            os.makedirs(d, exist_ok=True)

        self.catalog_file = os.path.join(self.metadata_dir, "catalog.json")
        self._init_catalog()

    def _init_catalog(self):
        if not os.path.exists(self.catalog_file):
            catalog = {
                "warehouse": self.warehouse_dir,
                "tables": {},
                "created_at": datetime.now().isoformat(),
            }
            with open(self.catalog_file, "w", encoding="utf-8") as f:
                json.dump(catalog, f, ensure_ascii=False, indent=2)

    def _load_catalog(self) -> Dict[str, Any]:
        try:
            with open(self.catalog_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            self._init_catalog()
            return json.load(open(self.catalog_file, "r", encoding="utf-8"))

    def _save_catalog(self, catalog: Dict[str, Any]):
        catalog["updated_at"] = datetime.now().isoformat()
        with open(self.catalog_file, "w", encoding="utf-8") as f:
            json.dump(catalog, f, ensure_ascii=False, indent=2)

    def create_table(self, table_name: str, schema_spec: Dict[str, str],
                     partition_by: Optional[List[str]] = None) -> Dict[str, Any]:
        catalog = self._load_catalog()
        if table_name in catalog["tables"]:
            return {"status": "exists", "table": table_name}

        table_dir = os.path.join(self.warehouse_dir, table_name)
        os.makedirs(table_dir, exist_ok=True)

        table_meta = {
            "name": table_name,
            "schema": schema_spec,
            "partition_by": partition_by or [],
            "location": table_dir,
            "snapshots": [],
            "created_at": datetime.now().isoformat(),
        }

        meta_file = os.path.join(self.metadata_dir, f"{table_name}.json")
        with open(meta_file, "w", encoding="utf-8") as f:
            json.dump(table_meta, f, ensure_ascii=False, indent=2)

        catalog["tables"][table_name] = {
            "metadata_file": meta_file,
            "location": table_dir,
            "created_at": table_meta["created_at"],
        }
        self._save_catalog(catalog)

        return {"status": "created", "table": table_name, "location": table_dir}

    def write_data(self, table_name: str, df: pd.DataFrame,
                   partition_values: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        start = datetime.now()
        catalog = self._load_catalog()

        if table_name not in catalog["tables"]:
            schema_spec = {col: str(dtype) for col, dtype in df.dtypes.items()}
            self.create_table(table_name, schema_spec)
            catalog = self._load_catalog()

        table_info = catalog["tables"][table_name]
        table_dir = table_info["location"]
        os.makedirs(table_dir, exist_ok=True)

        if partition_values:
            part_path_parts = []
            for k, v in sorted(partition_values.items()):
                part_path_parts.append(f"{k}={v}")
            if part_path_parts:
                table_dir = os.path.join(table_dir, *part_path_parts)
                os.makedirs(table_dir, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        filename = f"{table_name}_{timestamp}.parquet"
        file_path = os.path.join(table_dir, filename)

        records_count = len(df)
        file_size = 0

        try:
            if ICEBERG_AVAILABLE:
                table = pa.Table.from_pandas(df)
                pq.write_table(table, file_path, compression="snappy")
                file_size = os.path.getsize(file_path)
                storage_engine = "pyarrow_parquet"
            else:
                csv_path = file_path.replace(".parquet", ".csv")
                df.to_csv(csv_path, index=False, encoding="utf-8")
                file_size = os.path.getsize(csv_path)
                file_path = csv_path
                filename = os.path.basename(csv_path)
                storage_engine = "csv_fallback"
        except Exception as e:
            logger.error(f"Write data error: {e}")
            csv_path = file_path.replace(".parquet", ".csv")
            df.to_csv(csv_path, index=False, encoding="utf-8")
            file_size = os.path.getsize(csv_path)
            file_path = csv_path
            filename = os.path.basename(csv_path)
            storage_engine = "csv_emergency_fallback"

        meta_file = catalog["tables"][table_name]["metadata_file"]
        try:
            with open(meta_file, "r", encoding="utf-8") as f:
                table_meta = json.load(f)
        except Exception:
            table_meta = {"snapshots": []}

        snapshot = {
            "snapshot_id": timestamp,
            "timestamp": datetime.now().isoformat(),
            "records": records_count,
            "file": filename,
            "file_size_bytes": file_size,
            "partition": partition_values or {},
            "storage_engine": storage_engine,
        }
        table_meta.setdefault("snapshots", []).append(snapshot)
        with open(meta_file, "w", encoding="utf-8") as f:
            json.dump(table_meta, f, ensure_ascii=False, indent=2)

        duration = int((datetime.now() - start).total_seconds() * 1000)
        return {
            "status": "success",
            "table": table_name,
            "records_written": records_count,
            "file_size_bytes": file_size,
            "file_path": file_path,
            "storage_engine": storage_engine,
            "snapshot_id": timestamp,
            "write_ms": duration,
        }

    def read_table(self, table_name: str, limit: Optional[int] = None) -> Optional[pd.DataFrame]:
        catalog = self._load_catalog()
        if table_name not in catalog["tables"]:
            return None

        table_info = catalog["tables"][table_name]
        table_dir = table_info["location"]

        all_files = []
        for root, dirs, files in os.walk(table_dir):
            for fn in files:
                if fn.endswith(".parquet") or fn.endswith(".csv"):
                    all_files.append(os.path.join(root, fn))

        if not all_files:
            return pd.DataFrame()

        all_dfs = []
        for fp in sorted(all_files, reverse=True):
            try:
                if fp.endswith(".parquet"):
                    df = pd.read_parquet(fp)
                else:
                    df = pd.read_csv(fp, encoding="utf-8")
                all_dfs.append(df)
            except Exception as e:
                logger.warning(f"Failed to read {fp}: {e}")
                continue

        if not all_dfs:
            return pd.DataFrame()

        result = pd.concat(all_dfs, ignore_index=True)
        if limit:
            result = result.head(limit)
        return result

    def list_tables(self) -> List[Dict[str, Any]]:
        catalog = self._load_catalog()
        result = []
        for tname, tinfo in catalog["tables"].items():
            meta_file = tinfo.get("metadata_file", "")
            total_records = 0
            total_files = 0
            total_size = 0
            last_snapshot = None
            if meta_file and os.path.exists(meta_file):
                try:
                    with open(meta_file, "r", encoding="utf-8") as f:
                        meta = json.load(f)
                    snaps = meta.get("snapshots", [])
                    total_files = len(snaps)
                    total_records = sum(s.get("records", 0) for s in snaps)
                    total_size = sum(s.get("file_size_bytes", 0) for s in snaps)
                    if snaps:
                        last_snapshot = snaps[-1].get("timestamp")
                except Exception:
                    pass
            result.append({
                "name": tname,
                "location": tinfo.get("location"),
                "created_at": tinfo.get("created_at"),
                "total_records": total_records,
                "total_files": total_files,
                "total_size_bytes": total_size,
                "total_size_mb": round(total_size / 1024 / 1024, 3),
                "last_snapshot": last_snapshot,
            })
        return result

    def query_table(self, table_name: str, filters: Optional[Dict[str, Any]] = None) -> Optional[pd.DataFrame]:
        df = self.read_table(table_name)
        if df is None or df.empty:
            return df

        if filters:
            for col, val in filters.items():
                if col in df.columns:
                    df = df[df[col] == val]
        return df


_dask_engine: Optional[DaskEngine] = None
_iceberg_lake: Optional[IcebergDataLake] = None


def get_dask_engine() -> DaskEngine:
    global _dask_engine
    if _dask_engine is None:
        _dask_engine = DaskEngine()
    return _dask_engine


def get_iceberg_lake() -> IcebergDataLake:
    global _iceberg_lake
    if _iceberg_lake is None:
        _iceberg_lake = IcebergDataLake()
    return _iceberg_lake


def shutdown_engines():
    global _dask_engine, _iceberg_lake
    if _dask_engine:
        _dask_engine.shutdown()
        _dask_engine = None
    _iceberg_lake = None
