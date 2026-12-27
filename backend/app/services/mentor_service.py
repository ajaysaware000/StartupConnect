
from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    delete_record,
)


# ==========================================================
# MENTOR MANAGEMENT
# ==========================================================

# CREATE MENTOR
def create_mentor_service(mentor_data):
    data = mentor_data.model_dump(exclude_none=True)

    return create_record(
        "mentors",
        data,
        "Mentor registration failed."
    )


# GET ALL MENTORS
def get_all_mentors_service():
    supabase = get_supabase()

    result = (
        supabase.table("mentors")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data or []


# GET MENTOR BY ID
def get_mentor_by_id_service(mentor_id):
    return get_record(
        "mentors",
        mentor_id,
        "Mentor not found."
    )


# UPDATE MENTOR
def update_mentor_service(mentor_id, mentor_data):
    data = mentor_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No mentor information provided."
        )

    data["updated_at"] = current_timestamp()

    return update_record(
        "mentors",
        mentor_id,
        data,
        "Mentor not found."
    )


# DELETE MENTOR
def delete_mentor_service(mentor_id):
    return delete_record(
        "mentors",
        mentor_id,
        "Mentor not found."
    )


# ==========================================================
# MENTOR VERIFICATION
# ==========================================================

# UPDATE MENTOR VERIFICATION STATUS
def update_mentor_verification_service(
    mentor_id,
    verification_status
):
    allowed_statuses = [
        "Pending",
        "Verified",
        "Rejected"
    ]

    if verification_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid verification status."
        )

    return update_record(
        "mentors",
        mentor_id,
        {
            "verification_status": verification_status,
            "updated_at": current_timestamp()
        },
        "Mentor not found."
    )


# ==========================================================
# MENTOR AVAILABILITY
# ==========================================================

# UPDATE MENTOR AVAILABILITY STATUS
def update_mentor_availability_service(
    mentor_id,
    availability_status
):
    allowed_statuses = [
        "Available",
        "Busy",
        "Unavailable"
    ]

    if availability_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid availability status."
        )

    return update_record(
        "mentors",
        mentor_id,
        {
            "availability_status": availability_status,
            "updated_at": current_timestamp()
        },
        "Mentor not found."
    )
