
from typing import Optional

from fastapi import APIRouter, HTTPException

from app.models.progress import (
    StartupProgressCreate,
    StartupProgressUpdate,
    StartupMilestoneCreate,
    StartupMilestoneUpdate,
)

from app.services.progress_service import (
    create_startup_progress_service,
    get_all_startup_progress_service,
    get_startup_progress_by_id_service,
    update_startup_progress_service,
    delete_startup_progress_service,

    create_startup_milestone_service,
    get_all_startup_milestones_service,
    get_startup_milestone_by_id_service,
    update_startup_milestone_service,
    delete_startup_milestone_service,
)


router = APIRouter(
    tags=["Startup Progress & Milestones"]
)


# ==========================================================
# 1. STARTUP PROGRESS
# ==========================================================

@router.post("/startup-progress")
def create_startup_progress(progress: StartupProgressCreate):
    try:
        record = create_startup_progress_service(
            progress.model_dump()
        )

        return {
            "status": "success",
            "message": "Startup progress created successfully.",
            "progress": record
        }

    except HTTPException:
        raise


@router.get("/startup-progress")
def get_startup_progress():
    try:
        records = get_all_startup_progress_service()

        return {
            "status": "success",
            "total": len(records),
            "startup_progress": records
        }

    except HTTPException:
        raise


@router.get("/startup-progress/{progress_id}")
def get_startup_progress_by_id(progress_id: int):
    try:
        record = get_startup_progress_by_id_service(
            progress_id
        )

        return {
            "status": "success",
            "progress": record
        }

    except HTTPException:
        raise


@router.put("/startup-progress/{progress_id}")
def update_startup_progress(
    progress_id: int,
    update: StartupProgressUpdate
):
    try:
        record = update_startup_progress_service(
            progress_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Startup progress updated successfully.",
            "progress": record
        }

    except HTTPException:
        raise


@router.delete("/startup-progress/{progress_id}")
def delete_startup_progress(progress_id: int):
    try:
        record = delete_startup_progress_service(
            progress_id
        )

        return {
            "status": "success",
            "message": "Startup progress deleted successfully.",
            "deleted_progress": record
        }

    except HTTPException:
        raise


# ==========================================================
# 2. STARTUP MILESTONES
# ==========================================================

@router.post("/startup-milestones")
def create_startup_milestone(
    milestone: StartupMilestoneCreate
):
    try:
        record = create_startup_milestone_service(
            milestone.model_dump()
        )

        return {
            "status": "success",
            "message": "Milestone created successfully.",
            "milestone": record
        }

    except HTTPException:
        raise


@router.get("/startup-milestones")
def get_startup_milestones(
    progress_id: Optional[int] = None
):
    try:
        records = get_all_startup_milestones_service(
            progress_id=progress_id
        )

        return {
            "status": "success",
            "total": len(records),
            "milestones": records
        }

    except HTTPException:
        raise


@router.get("/startup-milestones/{milestone_id}")
def get_startup_milestone_by_id(milestone_id: int):
    try:
        record = get_startup_milestone_by_id_service(
            milestone_id
        )

        return {
            "status": "success",
            "milestone": record
        }

    except HTTPException:
        raise


@router.put("/startup-milestones/{milestone_id}")
def update_startup_milestone(
    milestone_id: int,
    update: StartupMilestoneUpdate
):
    try:
        record = update_startup_milestone_service(
            milestone_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Milestone updated successfully.",
            "milestone": record
        }

    except HTTPException:
        raise


@router.delete("/startup-milestones/{milestone_id}")
def delete_startup_milestone(milestone_id: int):
    try:
        record = delete_startup_milestone_service(
            milestone_id
        )

        return {
            "status": "success",
            "message": "Milestone deleted successfully.",
            "deleted_milestone": record
        }

    except HTTPException:
        raise
