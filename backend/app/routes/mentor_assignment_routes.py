
from typing import Optional

from fastapi import APIRouter, HTTPException

from app.models.mentor import (
    MentorProgramAssignmentCreate,
    MentorProgramAssignmentUpdate,
)

from app.services.mentor_assignment_service import (
    create_mentor_program_assignment_service,
    get_all_mentor_program_assignments_service,
    update_mentor_program_assignment_service,
    delete_mentor_program_assignment_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Mentor Program Assignments"]
)


# ==========================================================
# 1. CREATE MENTOR PROGRAM ASSIGNMENT
# ==========================================================

@router.post("/mentor-program-assignments", status_code=201)
def create_mentor_program_assignment(
    assignment: MentorProgramAssignmentCreate
):
    try:
        record = create_mentor_program_assignment_service(
            assignment
        )

        return {
            "status": "success",
            "message": "Mentor assigned to program successfully.",
            "assignment": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not assign mentor to program",
            error
        )


# ==========================================================
# 2. GET ALL MENTOR PROGRAM ASSIGNMENTS
# ==========================================================

@router.get("/mentor-program-assignments")
def get_mentor_program_assignments(
    mentor_id: Optional[int] = None,
    program_id: Optional[int] = None,
    status: Optional[str] = None
):
    try:
        assignments = get_all_mentor_program_assignments_service(
            mentor_id=mentor_id,
            program_id=program_id,
            status=status
        )

        return {
            "status": "success",
            "total": len(assignments),
            "assignments": assignments
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve mentor program assignments",
            error
        )


# ==========================================================
# 3. UPDATE MENTOR PROGRAM ASSIGNMENT
# ==========================================================

@router.put("/mentor-program-assignments/{assignment_id}")
def update_mentor_program_assignment(
    assignment_id: int,
    assignment: MentorProgramAssignmentUpdate
):
    try:
        record = update_mentor_program_assignment_service(
            assignment_id,
            assignment
        )

        return {
            "status": "success",
            "message": "Mentor program assignment updated successfully.",
            "assignment": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not update mentor program assignment",
            error
        )


# ==========================================================
# 4. DELETE MENTOR PROGRAM ASSIGNMENT
# ==========================================================

@router.delete("/mentor-program-assignments/{assignment_id}")
def delete_mentor_program_assignment(assignment_id: int):
    try:
        record = delete_mentor_program_assignment_service(
            assignment_id
        )

        return {
            "status": "success",
            "message": "Mentor program assignment deleted successfully.",
            "assignment": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not delete mentor program assignment",
            error
        )
