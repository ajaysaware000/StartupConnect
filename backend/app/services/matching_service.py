from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
)


def create_mentor_startup_match_service(match_data):
    supabase = get_supabase()

    mentor = get_record(
        "mentors",
        match_data.mentor_id,
        "Mentor not found."
    )

    get_record(
        "startups",
        match_data.startup_id,
        "Startup not found."
    )

    if mentor.get("verification_status") != "Verified":
        raise HTTPException(
            status_code=400,
            detail="Only verified mentors can be assigned."
        )

    if mentor.get("availability_status") == "Unavailable":
        raise HTTPException(
            status_code=400,
            detail="This mentor is currently unavailable."
        )

    existing = (
        supabase.table("mentor_startup_matches")
        .select("*")
        .eq("mentor_id", match_data.mentor_id)
        .eq("startup_id", match_data.startup_id)
        .eq("status", "Active")
        .execute()
    )

    if existing.data:
        raise HTTPException(
            status_code=409,
            detail="This mentor is already assigned to this startup."
        )

    data = {
        "mentor_id": match_data.mentor_id,
        "startup_id": match_data.startup_id,
        "match_reason": match_data.match_reason,
        "status": "Active"
    }

    return create_record(
        "mentor_startup_matches",
        data,
        "Mentor-startup matching failed."
    )


def get_all_mentor_startup_matches_service(
    mentor_id=None,
    startup_id=None,
    status=None
):
    supabase = get_supabase()

    query = (
        supabase.table("mentor_startup_matches")
        .select("*")
        .order("created_at", desc=True)
    )

    if mentor_id is not None:
        query = query.eq("mentor_id", mentor_id)

    if startup_id is not None:
        query = query.eq("startup_id", startup_id)

    if status is not None:
        query = query.eq("status", status)

    result = query.execute()

    return result.data or []


def get_mentor_startup_match_by_id_service(match_id):
    return get_record(
        "mentor_startup_matches",
        match_id,
        "Mentor-startup match not found."
    )


def update_mentor_startup_match_service(match_id, match_data):
    if match_data.status not in ["Active", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Active or Completed."
        )

    get_record(
        "mentor_startup_matches",
        match_id,
        "Mentor-startup match not found."
    )

    now = current_timestamp()

    data = {
        "status": match_data.status,
        "updated_at": now,
        "ended_at": (
            now if match_data.status == "Completed" else None
        )
    }

    if match_data.match_reason is not None:
        data["match_reason"] = match_data.match_reason

    return update_record(
        "mentor_startup_matches",
        match_id,
        data,
        "Mentor-startup match not found."
    )


def delete_mentor_startup_match_service(match_id):
    existing = get_record(
        "mentor_startup_matches",
        match_id,
        "Mentor-startup match not found."
    )

    if existing["status"] == "Completed":
        raise HTTPException(
            status_code=409,
            detail="This match is already completed."
        )

    now = current_timestamp()

    return update_record(
        "mentor_startup_matches",
        match_id,
        {
            "status": "Completed",
            "ended_at": now,
            "updated_at": now
        },
        "Mentor-startup match not found."
    )