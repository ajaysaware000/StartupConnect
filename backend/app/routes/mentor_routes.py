
from fastapi import APIRouter, HTTPException

from app.models.mentor import (
    MentorCreate,
    MentorUpdate,
    MentorVerificationUpdate,
    MentorAvailabilityUpdate,
)

from app.services.mentor_service import (
    create_mentor_service,
    get_all_mentors_service,
    get_mentor_by_id_service,
    update_mentor_service,
    delete_mentor_service,
    update_mentor_verification_service,
    update_mentor_availability_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Mentor Management"]
)


# ==========================================================
# 1. CREATE MENTOR
# ==========================================================

@router.post("/mentors", status_code=201)
def create_mentor(mentor: MentorCreate):
    try:
        record = create_mentor_service(mentor)

        return {
            "status": "success",
            "message": "Mentor registered successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Mentor registration failed", error)


# ==========================================================
# 2. GET ALL MENTORS
# ==========================================================

@router.get("/mentors")
def get_mentors():
    try:
        mentors = get_all_mentors_service()

        return {
            "status": "success",
            "total": len(mentors),
            "mentors": mentors
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentors", error)


# ==========================================================
# 3. GET MENTOR BY ID
# ==========================================================

@router.get("/mentors/{mentor_id}")
def get_mentor(mentor_id: int):
    try:
        mentor = get_mentor_by_id_service(mentor_id)

        return {
            "status": "success",
            "mentor": mentor
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor", error)


# ==========================================================
# 4. UPDATE MENTOR
# ==========================================================

@router.put("/mentors/{mentor_id}")
def update_mentor(
    mentor_id: int,
    mentor: MentorUpdate
):
    try:
        record = update_mentor_service(
            mentor_id,
            mentor
        )

        return {
            "status": "success",
            "message": "Mentor updated successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor", error)


# ==========================================================
# 5. DELETE MENTOR
# ==========================================================

@router.delete("/mentors/{mentor_id}")
def delete_mentor(mentor_id: int):
    try:
        existing = delete_mentor_service(mentor_id)

        return {
            "status": "success",
            "message": "Mentor deleted successfully.",
            "deleted_mentor": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor", error)


# ==========================================================
# 6. UPDATE MENTOR VERIFICATION
# ==========================================================

@router.put("/mentors/{mentor_id}/verification")
def update_mentor_verification(
    mentor_id: int,
    update: MentorVerificationUpdate
):
    try:
        record = update_mentor_verification_service(
            mentor_id,
            update.verification_status
        )

        return {
            "status": "success",
            "message": "Mentor verification updated successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor verification", error)


# ==========================================================
# 7. UPDATE MENTOR AVAILABILITY
# ==========================================================

@router.put("/mentors/{mentor_id}/availability")
def update_mentor_availability(
    mentor_id: int,
    update: MentorAvailabilityUpdate
):
    try:
        record = update_mentor_availability_service(
            mentor_id,
            update.availability_status
        )

        return {
            "status": "success",
            "message": "Mentor availability updated successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor availability", error)
