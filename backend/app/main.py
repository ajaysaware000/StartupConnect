
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import (
    APP_TITLE,
    APP_DESCRIPTION,
    APP_VERSION,
    ALLOWED_ORIGINS,
)

from app.core.database import get_supabase

# ==========================================================
# IMPORT ALL ROUTE MODULES
# ==========================================================

from app.routes.startup_routes import router as startup_router
from app.routes.mentor_routes import router as mentor_router
from app.routes.investor_routes import router as investor_router
from app.routes.matching_routes import router as matching_router

from app.routes.mentor_application_routes import (
    router as mentor_application_router
)

from app.routes.mentor_assignment_routes import (
    router as mentor_assignment_router
)

from app.routes.mentor_connect_routes import (
    router as mentor_connect_router
)

from app.routes.investor_connect_routes import (
    router as investor_connect_router
)

from app.routes.incubator_routes import router as incubator_router
from app.routes.program_routes import router as program_router
from app.routes.progress_routes import router as progress_router
from app.routes.statistics_routes import router as statistics_router
from app.routes.notification_routes import router as notification_router
from app.routes.settings_routes import router as settings_router


# ==========================================================
# FASTAPI APPLICATION
# ==========================================================

app = FastAPI(
    title=APP_TITLE,
    description=APP_DESCRIPTION,
    version=APP_VERSION
)


# ==========================================================
# CORS CONFIGURATION
# ==========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================================
# ROOT AND HEALTH APIs
# ==========================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to StartupConnect API",
        "status": "Running",
        "version": APP_VERSION
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "StartupConnect"
    }


@app.get("/db-test")
def test_database_connection():
    try:
        supabase = get_supabase()

        result = (
            supabase.table("startups")
            .select("id")
            .limit(1)
            .execute()
        )

        return {
            "status": "success",
            "message": "FastAPI successfully connected to Supabase.",
            "table": "startups",
            "database_query_successful": True,
            "records_found": len(result.data or [])
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Supabase database test failed: {str(error)}"
        )


# ==========================================================
# REGISTER ALL API ROUTERS
# ==========================================================

app.include_router(startup_router)
app.include_router(mentor_router)
app.include_router(investor_router)
app.include_router(matching_router)
app.include_router(mentor_application_router)
app.include_router(mentor_assignment_router)
app.include_router(mentor_connect_router)
app.include_router(investor_connect_router)
app.include_router(incubator_router)
app.include_router(program_router)
app.include_router(progress_router)
app.include_router(statistics_router)
app.include_router(notification_router)

# NEW: Register Settings router
app.include_router(settings_router)


# ==========================================================
# APPLICATION INFORMATION
# ==========================================================

@app.get("/api-info")
def api_information():
    return {
        "project": "StartupConnect",
        "version": APP_VERSION,
        "total_route_modules": 14,
        "message": "All API route modules are registered."
    }
