
from typing import Optional

from fastapi import APIRouter, HTTPException

from app.models.program import (
    ProgramCreate,
    ProgramUpdate,
)

from app.services.program_service import (
    create_program_service,
    get_all_programs_service,
    get_program_by_id_service,
    update_program_service,
    delete_program_service,
)


router = APIRouter(
    tags=["Programs & Activities"]
)


# ==========================================================
# 1. CREATE PROGRAM
# ==========================================================

@router.post("/programs", status_code=201)
def create_program(program: ProgramCreate):
    try:
        record = create_program_service(
            program.model_dump(exclude_none=True)
        )

        return {
            "status": "success",
            "message": "Program created successfully.",
            "program": record
        }

    except HTTPException:
        raise


# ==========================================================
# 2. GET ALL PROGRAMS
# ==========================================================

@router.get("/programs")
def get_programs(
    incubator_id: Optional[int] = None
):
    try:
        records = get_all_programs_service(
            incubator_id=incubator_id
        )

        return {
            "status": "success",
            "total": len(records),
            "programs": records
        }

    except HTTPException:
        raise


# ==========================================================
# 3. GET PROGRAM BY ID
# ==========================================================

@router.get("/programs/{program_id}")
def get_program(program_id: int):
    try:
        record = get_program_by_id_service(
            program_id
        )

        return {
            "status": "success",
            "program": record
        }

    except HTTPException:
        raise


# ==========================================================
# 4. UPDATE PROGRAM
# ==========================================================

@router.put("/programs/{program_id}")
def update_program(
    program_id: int,
    update: ProgramUpdate
):
    try:
        record = update_program_service(
            program_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Program updated successfully.",
            "program": record
        }

    except HTTPException:
        raise


# ==========================================================
# 5. DELETE PROGRAM
# ==========================================================

@router.delete("/programs/{program_id}")
def delete_program(program_id: int):
    try:
        record = delete_program_service(
            program_id
        )

        return {
            "status": "success",
            "message": "Program deleted successfully.",
            "deleted_program": record
        }

    except HTTPException:
        raise
