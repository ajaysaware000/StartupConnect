
from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    delete_record,
)


PROGRESS_STATUSES = [
    "Not Started",
    "In Progress",
    "Completed",
    "Delayed"
]

MILESTONE_STATUSES = [
    "Pending",
    "In Progress",
    "Completed",
    "Delayed"
]


# ==========================================================
# STARTUP PROGRESS
# ==========================================================

# CREATE STARTUP PROGRESS
def create_startup_progress_service(progress_data):
    data = progress_data.model_dump()

    if data.get("status") not in PROGRESS_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid progress status."
        )

    if data.get("progress_percentage") is not None:
        if not 0 <= data["progress_percentage"] <= 100:
            raise HTTPException(
                status_code=400,
                detail="Progress percentage must be between 0 and 100."
            )

    if data.get("deadline"):
        data["deadline"] = data["deadline"].isoformat()

    return create_record(
        "startup_progress",
        data,
        "Could not create startup progress."
    )


# GET ALL STARTUP PROGRESS
def get_all_startup_progress_service():
    supabase = get_supabase()

    result = (
        supabase.table("startup_progress")
        .select("*")
        .order("id", desc=True)
        .execute()
    )

    return result.data or []


# GET STARTUP PROGRESS BY ID
def get_startup_progress_by_id_service(progress_id):
    return get_record(
        "startup_progress",
        progress_id,
        "Startup progress not found."
    )


# UPDATE STARTUP PROGRESS
def update_startup_progress_service(progress_id, progress_data):

    # Confirm that progress exists.
    get_record(
        "startup_progress",
        progress_id,
        "Startup progress not found."
    )

    data = progress_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No progress information provided."
        )

    if (
        "status" in data
        and data["status"] not in PROGRESS_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid progress status."
        )

    if (
        "progress_percentage" in data
        and data["progress_percentage"] is not None
        and not 0 <= data["progress_percentage"] <= 100
    ):
        raise HTTPException(
            status_code=400,
            detail="Progress percentage must be between 0 and 100."
        )

    if data.get("deadline"):
        data["deadline"] = data["deadline"].isoformat()

    data["updated_at"] = current_timestamp()

    return update_record(
        "startup_progress",
        progress_id,
        data,
        "Startup progress not found."
    )


# DELETE STARTUP PROGRESS
def delete_startup_progress_service(progress_id):
    return delete_record(
        "startup_progress",
        progress_id,
        "Startup progress not found."
    )


# ==========================================================
# STARTUP MILESTONES
# ==========================================================

# CREATE STARTUP MILESTONE
def create_startup_milestone_service(milestone_data):

    data = milestone_data.model_dump()

    # Confirm parent progress exists.
    get_record(
        "startup_progress",
        data["progress_id"],
        "Startup progress not found."
    )

    if data.get("status") not in MILESTONE_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid milestone status."
        )

    if data.get("target_date"):
        data["target_date"] = data["target_date"].isoformat()

    if data.get("completion_date"):
        data["completion_date"] = data["completion_date"].isoformat()

    return create_record(
        "startup_milestones",
        data,
        "Could not create milestone."
    )


# GET ALL STARTUP MILESTONES
def get_all_startup_milestones_service(progress_id=None):
    supabase = get_supabase()

    query = supabase.table("startup_milestones").select("*")

    if progress_id is not None:
        query = query.eq("progress_id", progress_id)

    result = (
        query
        .order("id", desc=True)
        .execute()
    )

    return result.data or []


# GET STARTUP MILESTONE BY ID
def get_startup_milestone_by_id_service(milestone_id):
    return get_record(
        "startup_milestones",
        milestone_id,
        "Milestone not found."
    )


# UPDATE STARTUP MILESTONE
def update_startup_milestone_service(milestone_id, milestone_data):

    # Confirm milestone exists.
    get_record(
        "startup_milestones",
        milestone_id,
        "Milestone not found."
    )

    data = milestone_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No milestone information provided."
        )

    if (
        "status" in data
        and data["status"] not in MILESTONE_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid milestone status."
        )

    if data.get("target_date"):
        data["target_date"] = data["target_date"].isoformat()

    if data.get("completion_date"):
        data["completion_date"] = data["completion_date"].isoformat()

    data["updated_at"] = current_timestamp()

    return update_record(
        "startup_milestones",
        milestone_id,
        data,
        "Milestone not found."
    )


# DELETE STARTUP MILESTONE
def delete_startup_milestone_service(milestone_id):
    return delete_record(
        "startup_milestones",
        milestone_id,
        "Milestone not found."
    )
