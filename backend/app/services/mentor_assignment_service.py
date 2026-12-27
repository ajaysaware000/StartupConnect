from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    delete_record,
)


def create_mentor_program_assignment_service(assignment):
    supabase = get_supabase()

    get_record(
        "mentors",
        assignment.mentor_id,
        "Mentor not found"
    )

    get_record(
        "programs",
        assignment.program_id,
        "Program not found"
    )

    if assignment.status not in ["Active", "Old"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Active or Old"
        )

    existing = (
        supabase.table("mentor_program_assignments")
        .select("*")
        .eq("mentor_id", assignment.mentor_id)
        .eq("program_id", assignment.program_id)
        .eq("status", "Active")
        .execute()
    )

    if existing.data and assignment.status == "Active":
        raise HTTPException(
            status_code=409,
            detail="This mentor already has an active assignment to this program"
        )

    now = current_timestamp()

    data = {
        "mentor_id": assignment.mentor_id,
        "program_id": assignment.program_id,
        "status": assignment.status,
        "assigned_at": now,
        "ended_at": now if assignment.status == "Old" else None,
        "created_at": now,
        "updated_at": now
    }

    return create_record(
        "mentor_program_assignments",
        data,
        "Unable to create mentor assignment"
    )


def get_all_mentor_program_assignments_service(
    mentor_id=None,
    program_id=None,
    status=None
):
    supabase = get_supabase()

    query = supabase.table(
        "mentor_program_assignments"
    ).select("*")

    if mentor_id is not None:
        query = query.eq("mentor_id", mentor_id)

    if program_id is not None:
        query = query.eq("program_id", program_id)

    if status is not None:
        if status not in ["Active", "Old"]:
            raise HTTPException(
                status_code=400,
                detail="Status must be Active or Old"
            )

        query = query.eq("status", status)

    result = query.order(
        "created_at",
        desc=True
    ).execute()

    return result.data or []


def update_mentor_program_assignment_service(
    assignment_id,
    assignment
):
    if assignment.status not in ["Active", "Old"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Active or Old"
        )

    get_record(
        "mentor_program_assignments",
        assignment_id,
        "Mentor assignment not found"
    )

    now = current_timestamp()

    update_data = {
        "status": assignment.status,
        "updated_at": now,
        "ended_at": now if assignment.status == "Old" else None
    }

    return update_record(
        "mentor_program_assignments",
        assignment_id,
        update_data,
        "Mentor assignment not found"
    )


def delete_mentor_program_assignment_service(assignment_id):
    return delete_record(
        "mentor_program_assignments",
        assignment_id,
        "Mentor assignment not found"
    )