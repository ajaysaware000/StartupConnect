from datetime import date

from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    delete_record,
)


PROGRAM_STATUSES = [
    "Upcoming",
    "Ongoing",
    "Completed",
    "Cancelled"
]


# CREATE PROGRAM

def create_program_service(program_data):
    data = program_data.model_dump(exclude_none=True)

    if data.get("incubator_id") is not None:
        get_record(
            "incubators",
            data["incubator_id"],
            "Incubator not found."
        )

    if data["status"] not in PROGRAM_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid program status."
        )

    if data.get("end_date") and data["end_date"] < data["start_date"]:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date."
        )

    data["start_date"] = data["start_date"].isoformat()

    if data.get("end_date"):
        data["end_date"] = data["end_date"].isoformat()

    return create_record(
        "programs",
        data,
        "Program creation failed."
    )


# GET ALL PROGRAMS

def get_all_programs_service(incubator_id=None):
    supabase = get_supabase()

    query = supabase.table("programs").select("*")

    if incubator_id is not None:
        get_record(
            "incubators",
            incubator_id,
            "Incubator not found."
        )
        query = query.eq("incubator_id", incubator_id)

    result = query.order(
        "created_at",
        desc=True
    ).execute()

    return result.data or []


# GET PROGRAM BY ID

def get_program_by_id_service(program_id):
    return get_record(
        "programs",
        program_id,
        "Program not found."
    )


# UPDATE PROGRAM

def update_program_service(program_id, program_data):
    existing = get_record(
        "programs",
        program_id,
        "Program not found."
    )

    data = program_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No program information provided."
        )

    if (
        "incubator_id" in data
        and data["incubator_id"] is not None
    ):
        get_record(
            "incubators",
            data["incubator_id"],
            "Incubator not found."
        )

    if (
        "status" in data
        and data["status"] not in PROGRAM_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid program status."
        )

    start_date = data.get(
        "start_date",
        date.fromisoformat(existing["start_date"])
    )

    existing_end = existing.get("end_date")

    end_date = data.get(
        "end_date",
        date.fromisoformat(existing_end) if existing_end else None
    )

    if end_date and end_date < start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date."
        )

    if "start_date" in data and data["start_date"]:
        data["start_date"] = data["start_date"].isoformat()

    if "end_date" in data and data["end_date"]:
        data["end_date"] = data["end_date"].isoformat()

    data["updated_at"] = current_timestamp()

    return update_record(
        "programs",
        program_id,
        data,
        "Program not found."
    )


# DELETE PROGRAM

def delete_program_service(program_id):
    return delete_record(
        "programs",
        program_id,
        "Program not found."
    )