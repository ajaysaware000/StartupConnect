
from fastapi import APIRouter, HTTPException

from app.models.mentor import (
    MentorApplicationCreate,
    MentorApplicationReview,
)

from app.services.mentor_application_service import (
    create_mentor_application_service,
    get_all_mentor_applications_service,
    get_mentor_application_by_id_service,
    review_mentor_application_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Mentor Applications"]
)


# ==========================================================
# 1. CREATE MENTOR APPLICATION
# ==========================================================

@router.post("/mentor-applications", status_code=201)
def create_mentor_application(
    application: MentorApplicationCreate
):
    try:
        record = create_mentor_application_service(application)

        return {
            "status": "success",
            "message": "Mentor application submitted successfully.",
            "application": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Mentor application submission failed", error)


# ==========================================================
# 2. GET ALL MENTOR APPLICATIONS
# ==========================================================

@router.get("/mentor-applications")
def get_mentor_applications(status: str = None):
    try:
        applications = get_all_mentor_applications_service(
            status=status
        )

        return {
            "status": "success",
            "total": len(applications),
            "applications": applications
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor applications", error)


# ==========================================================
# 3. GET MENTOR APPLICATION BY ID
# ==========================================================

@router.get("/mentor-applications/{application_id}")
def get_mentor_application(application_id: int):
    try:
        application = get_mentor_application_by_id_service(
            application_id
        )

        return {
            "status": "success",
            "application": application
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor application", error)


# ==========================================================
# 4. REVIEW MENTOR APPLICATION
# ==========================================================

@router.put("/mentor-applications/{application_id}/review")
def review_mentor_application(
    application_id: int,
    review: MentorApplicationReview
):
    try:
        result = review_mentor_application_service(
            application_id,
            review
        )

        if review.status == "Approved":
            return {
                "status": "success",
                "message": "Mentor application approved successfully.",
                "application": result["application"],
                "mentor": result["mentor"]
            }

        return {
            "status": "success",
            "message": "Mentor application rejected.",
            "application": result["application"]
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not review mentor application", error)
