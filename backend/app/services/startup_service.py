from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    delete_record,
)


def create_startup_service(startup_data):
    data = startup_data.model_dump(exclude_none=True)
    data["status"] = "Pending"

    return create_record(
        "startups",
        data,
        "Startup registration failed."
    )


def get_all_startups_service():
    supabase = get_supabase()

    result = (
        supabase.table("startups")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data


def get_startup_by_id_service(startup_id):
    return get_record(
        "startups",
        startup_id,
        "Startup not found."
    )


def update_startup_service(startup_id, startup_data):
    data = startup_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No startup information provided for update."
        )

    data["updated_at"] = current_timestamp()

    return update_record(
        "startups",
        startup_id,
        data,
        "Startup not found."
    )


def update_startup_status_service(startup_id, status):
    allowed_statuses = [
        "Pending",
        "Approved",
        "Under Review",
        "Rejected"
    ]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid startup status."
        )

    return update_record(
        "startups",
        startup_id,
        {
            "status": status,
            "updated_at": current_timestamp()
        },
        "Startup not found."
    )


def delete_startup_service(startup_id):
    return delete_record(
        "startups",
        startup_id,
        "Startup not found."
    )