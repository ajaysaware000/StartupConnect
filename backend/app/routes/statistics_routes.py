
from fastapi import APIRouter, HTTPException

from app.services.statistics_service import (
    get_statistics_overview_service,
    get_platform_analytics_service,
    get_mentor_activity_summary_service,
)


router = APIRouter(
    tags=["Statistics & Reports"]
)


# ==========================================================
# 1. STATISTICS OVERVIEW
# ==========================================================

@router.get("/statistics/overview")
def get_statistics_overview():
    try:
        statistics = get_statistics_overview_service()

        return {
            "status": "success",
            "statistics": statistics
        }

    except HTTPException:
        raise


# ==========================================================
# 2. PLATFORM ANALYTICS
# ==========================================================

@router.get("/statistics/analytics")
def get_platform_analytics():
    try:
        analytics = get_platform_analytics_service()

        return {
            "status": "success",
            "analytics": analytics
        }

    except HTTPException:
        raise


# ==========================================================
# 3. MENTOR ACTIVITY SUMMARY
# ==========================================================

@router.get("/mentor-activity/summary")
def get_mentor_activity_summary():
    try:
        summary = get_mentor_activity_summary_service()

        return {
            "status": "success",
            "summary": summary
        }

    except HTTPException:
        raise
