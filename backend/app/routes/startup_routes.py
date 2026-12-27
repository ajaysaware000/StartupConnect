
from fastapi import APIRouter, HTTPException

from app.models.startup import (
    StartupCreate,
    StartupUpdate,
    StartupStatusUpdate,
)

from app.services.startup_service import (
    create_startup_service,
    get_all_startups_service,
    get_startup_by_id_service,
    update_startup_service,
    update_startup_status_service,
    delete_startup_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Startup Management"]
)


# ==========================================================
# 1. CREATE STARTUP
# ==========================================================

@router.post("/startups", status_code=201)
def create_startup(startup: StartupCreate):
    try:
        record = create_startup_service(startup)

        return {
            "status": "success",
            "message": "Startup registered successfully.",
            "startup": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Startup registration failed", error)


# ==========================================================
# 2. GET ALL STARTUPS
# ==========================================================

@router.get("/startups")
def get_startups():
    try:
        startups = get_all_startups_service()

        return {
            "status": "success",
            "total": len(startups),
            "startups": startups
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve startups", error)


# ==========================================================
# 3. GET STARTUP BY ID
# ==========================================================

@router.get("/startups/{startup_id}")
def get_startup(startup_id: int):
    try:
        startup = get_startup_by_id_service(startup_id)

        return {
            "status": "success",
            "startup": startup
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve startup", error)


# ==========================================================
# 4. UPDATE STARTUP
# ==========================================================

@router.put("/startups/{startup_id}")
def update_startup(
    startup_id: int,
    startup: StartupUpdate
):
    try:
        record = update_startup_service(
            startup_id,
            startup
        )

        return {
            "status": "success",
            "message": "Startup details updated successfully.",
            "startup": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update startup", error)


# ==========================================================
# 5. UPDATE STARTUP STATUS
# ==========================================================

@router.put("/startups/{startup_id}/status")
def update_startup_status(
    startup_id: int,
    update: StartupStatusUpdate
):
    try:
        record = update_startup_status_service(
            startup_id,
            update.status
        )

        return {
            "status": "success",
            "message": "Startup status updated successfully.",
            "startup": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update startup status", error)


# ==========================================================
# 6. DELETE STARTUP
# ==========================================================

@router.delete("/startups/{startup_id}")
def delete_startup(startup_id: int):
    try:
        existing = delete_startup_service(startup_id)

        return {
            "status": "success",
            "message": "Startup deleted successfully.",
            "deleted_startup": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete startup", error)
