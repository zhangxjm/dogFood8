from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi import Request
from pathlib import Path
import logging
import sys

from app.config import settings
from app.routers import auth, hospitals, users, images, reports, federated, ai_diagnosis, dashboard

logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="医疗影像联邦学习协同诊断平台 - 基于隐私计算框架实现多医院影像数据联合建模",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

static_dir = Path(__file__).resolve().parent.parent / "static"
templates_dir = Path(__file__).resolve().parent.parent / "templates"

if static_dir.exists():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

templates = Jinja2Templates(directory=str(templates_dir)) if templates_dir.exists() else None


@app.on_event("startup")
async def startup_event():
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    from app.init_db import init_database
    try:
        init_database()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Database initialization error: {e}")

    from app.services.minio_service import minio_storage
    from app.services.kafka_service import kafka_service
    from app.fl.orchestrator import fl_orchestrator

    logger.info(f"MinIO available: {minio_storage.is_available()}")
    logger.info(f"Kafka available: {kafka_service.is_available()}")
    logger.info("Services initialized")


@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down application...")
    from app.services.kafka_service import kafka_service
    try:
        kafka_service.close()
    except Exception:
        pass
    logger.info("Application shutdown complete")


@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    index_file = static_dir / "index.html"
    if index_file.exists():
        with open(index_file, "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    return HTMLResponse(content="""
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>医疗影像联邦学习协同诊断平台</title>
    <link rel="stylesheet" href="/static/css/style.css">
</head>
<body>
    <div id="app"></div>
    <script src="/static/js/app.js"></script>
</body>
</html>
    """)


@app.get("/api/health")
async def health_check():
    from app.services.minio_service import minio_storage
    from app.services.kafka_service import kafka_service
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "services": {
            "minio": minio_storage.is_available(),
            "kafka": kafka_service.is_available()
        }
    }


@app.get("/api/system/info")
async def system_info():
    from app.services.minio_service import minio_storage
    from app.services.kafka_service import kafka_service
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "database": settings.DATABASE_URL,
        "services": {
            "minio": {
                "available": minio_storage.is_available(),
                "endpoint": f"{settings.MINIO_ENDPOINT}:{settings.MINIO_PORT}"
            },
            "kafka": {
                "available": kafka_service.is_available(),
                "bootstrap_servers": settings.KAFKA_BOOTSTRAP_SERVERS
            }
        },
        "federated_learning": {
            "num_clients": settings.FL_NUM_CLIENTS,
            "num_rounds": settings.FL_NUM_ROUNDS,
            "learning_rate": settings.FL_LEARNING_RATE,
            "batch_size": settings.FL_BATCH_SIZE
        }
    }


app.include_router(auth.router)
app.include_router(hospitals.router)
app.include_router(users.router)
app.include_router(images.router)
app.include_router(reports.router)
app.include_router(federated.router)
app.include_router(ai_diagnosis.router)
app.include_router(dashboard.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info"
    )
