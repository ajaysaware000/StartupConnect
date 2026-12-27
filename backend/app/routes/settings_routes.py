
from fastapi import APIRouter, HTTPException

from app.models.settings import SettingsUpdate
from app.services.settings_service import (
    get_settings_service,
    update_settings_service,
)

router = APIRouter(tags=["Settings"])


@router.get("/settings")
def get_settings():
    try:
        settings = get_settings_service()
        return {
            "status": "success",
            "settings": settings
        }
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch settings: {str(error)}"
        )


@router.put("/settings")
def update_settings(settings: SettingsUpdate):
    try:
        record = update_settings_service(settings)
        return {
            "status": "success",
            "message": "Settings updated successfully",
            "settings": record
        }
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not update settings: {str(error)}"
        )
