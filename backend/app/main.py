"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import json_handler

app = FastAPI(
    title="JSON Editor API",
    description="Backend API for the JSON Editor application",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(json_handler.router, prefix="/api/json", tags=["json"])


@app.get("/health")
def health_check() -> dict[str, str]:
    """Check API health status."""
    return {"status": "ok"}
