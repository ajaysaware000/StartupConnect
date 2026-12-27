
from fastapi import APIRouter, HTTPException

from app.models.incubator import IncubatorCreate

from app.services.incubator_service import (
    create_incubator_service,
    get_all_incubators_service,
)


router = APIRouter(
    tags=["Incubator Management"]
)


# ==========================================================
# CREATE INCUBATOR
# ==========================================================

@router.post("/incubators", status_code=201)
def create_incubator(incubator: IncubatorCreate):
    try:
        record = create_incubator_service(
            incubator.model_dump(exclude_none=True)
        )

        return {
            "status": "success",
            "message": "Incubator created successfully.",
            "incubator": record
        }

    except HTTPException:
        raise


# ==========================================================
# GET ALL INCUBATORS
# ==========================================================

@router.get("/incubators")
def get_incubators():
    try:
        records = get_all_incubators_service()

        return {
            "status": "success",
            "total": len(records),
            "incubators": records
        }

    except HTTPException:
        raise
