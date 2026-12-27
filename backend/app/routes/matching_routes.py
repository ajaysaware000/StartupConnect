
from typing import Optional

from fastapi import APIRouter, HTTPException

from app.models.mentor import (
    MentorStartupMatchCreate,
    MentorStartupMatchUpdate,
)

from app.services.matching_service import (
    create_mentor_startup_match_service,
    get_all_mentor_startup_matches_service,
    get_mentor_startup_match_by_id_service,
    update_mentor_startup_match_service,
    delete_mentor_startup_match_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Mentor–Startup Matching"]
)


# ==========================================================
# 1. CREATE MENTOR–STARTUP MATCH
# ==========================================================

@router.post("/mentor-startup-matches", status_code=201)
def create_mentor_startup_match(
    match: MentorStartupMatchCreate
):
    try:
        record = create_mentor_startup_match_service(match)

        return {
            "status": "success",
            "message": "Mentor assigned to startup successfully.",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not assign mentor to startup",
            error
        )


# ==========================================================
# 2. GET ALL MENTOR–STARTUP MATCHES
# ==========================================================

@router.get("/mentor-startup-matches")
def get_mentor_startup_matches(
    mentor_id: Optional[int] = None,
    startup_id: Optional[int] = None,
    status: Optional[str] = None
):
    try:
        matches = get_all_mentor_startup_matches_service(
            mentor_id=mentor_id,
            startup_id=startup_id,
            status=status
        )

        return {
            "status": "success",
            "total": len(matches),
            "matches": matches
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve mentor-startup matches",
            error
        )


# ==========================================================
# 3. GET MATCH BY ID
# ==========================================================

@router.get("/mentor-startup-matches/{match_id}")
def get_mentor_startup_match(match_id: int):
    try:
        record = get_mentor_startup_match_by_id_service(
            match_id
        )

        return {
            "status": "success",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve mentor-startup match",
            error
        )


# ==========================================================
# 4. UPDATE MENTOR–STARTUP MATCH
# ==========================================================

@router.put("/mentor-startup-matches/{match_id}")
def update_mentor_startup_match(
    match_id: int,
    match: MentorStartupMatchUpdate
):
    try:
        record = update_mentor_startup_match_service(
            match_id,
            match
        )

        return {
            "status": "success",
            "message": "Mentor-startup match updated successfully.",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not update mentor-startup match",
            error
        )


# ==========================================================
# 5. DELETE (SOFT DELETE) MENTOR–STARTUP MATCH
# ==========================================================

@router.delete("/mentor-startup-matches/{match_id}")
def delete_mentor_startup_match(match_id: int):
    try:
        record = delete_mentor_startup_match_service(
            match_id
        )

        return {
            "status": "success",
            "message": (
                "Mentor-startup match removed from active matches. "
                "History preserved."
            ),
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not remove mentor-startup match",
            error
        )
