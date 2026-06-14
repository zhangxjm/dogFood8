from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine, Base, SessionLocal
from app.data_lake import get_dask_engine, get_iceberg_lake, shutdown_engines
from app.routers import auth, departments, resources, incidents, dispatches, videos, analytics, data_lake_api

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend")
STATIC_DIR = os.path.join(FRONTEND_DIR, "static")


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    try:
        get_dask_engine()
        get_iceberg_lake()
    except Exception as e:
        print(f"Warning: Failed to initialize data engines: {e}")
    yield
    shutdown_engines()


app = FastAPI(
    title="应急指挥调度大数据中台",
    description="整合消防、公安、医疗、交通应急资源数据的湖仓一体大数据平台",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(departments.router)
app.include_router(resources.router)
app.include_router(incidents.router)
app.include_router(dispatches.router)
app.include_router(videos.router)
app.include_router(analytics.router)
app.include_router(data_lake_api.router)


@app.get("/api/health")
async def root_health():
    return {
        "status": "ok",
        "service": "应急指挥调度大数据中台",
        "version": "2.0.0",
        "docs": "/docs",
    }


if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
async def serve_index():
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {
        "message": "应急指挥调度大数据中台 API 服务运行中",
        "docs": "/docs",
        "api_health": "/api/health",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
