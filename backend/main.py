import os
import sys
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

# Resolve project paths
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.append(PROJECT_ROOT)

from backend.services.prediction_service import is_model_loaded, load_pipeline_safe, get_model_error
from backend.routes.predict import router as predict_router
from backend.routes.analytics import router as analytics_router
from backend.routes.model import router as model_router

app = FastAPI(
    title="ChurnSense AI REST API",
    description="Customer Churn Prediction & Retention Intelligence backend services.",
    version="1.0.0"
)

# CORS configuration
allowed_origins_env = os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup: Trigger model pipeline load and pre-warm analytics cache
@app.on_event("startup")
def startup_event():
    load_pipeline_safe()
    # Pre-warm the prediction cache on startup (runs once, ~2-3 seconds)
    # so the first dashboard request is fast instead of blocking for 15+ seconds
    try:
        from backend.services.analytics_service import get_cached_predictions
        preds = get_cached_predictions()
        print(f"INFO:     Prediction cache warmed: {len(preds)} records pre-computed.")
    except Exception as e:
        print(f"WARNING:  Could not pre-warm prediction cache: {e}")

# Health check endpoint
@app.get("/api/health")
def health_check():
    """
    Returns live health details of the backend and verifies if the ML model is successfully loaded.
    """
    loaded = is_model_loaded()
    status = "ok" if loaded else "degraded"
    error = get_model_error()
    
    return {
        "status": status,
        "model_loaded": loaded,
        "error": error if not loaded else None
    }

# Register Sub-Routers under /api
app.include_router(predict_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(model_router, prefix="/api")

# Global Exception Handlers for Clean Responses
@app.exception_handler(Exception)
def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred in ChurnSense backend. Please try again later."}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
