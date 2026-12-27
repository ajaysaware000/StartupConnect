from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    handle_error,
)


def create_mentor_application_service(application):
    supabase = get_supabase()
    data = application.model_dump(exclude_none=True)

    existing = (
        supabase.table("mentor_applications")
        .select("id,status")
        .eq("email", data["email"])
        .in_("status", ["Pending", "Approved"])
        .execute()
    )

    if existing.data:
        raise HTTPException(
            status_code=409,
            detail="A pending or approved application already exists for this email."
        )

    data["status"] = "Pending"

    return create_record(
        "mentor_applications",
        data,
        "Mentor application submission failed."
    )


def get_all_mentor_applications_service(status=None):
    supabase = get_supabase()

    query = supabase.table("mentor_applications").select("*")

    if status:
        allowed_statuses = ["Pending", "Approved", "Rejected"]

        if status not in allowed_statuses:
            raise HTTPException(
                status_code=400,
                detail="Invalid application status."
            )

        query = query.eq("status", status)

    result = query.order("submitted_at", desc=True).execute()

    return result.data or []


def get_mentor_application_by_id_service(application_id):
    return get_record(
        "mentor_applications",
        application_id,
        "Mentor application not found."
    )


def review_mentor_application_service(application_id, review):
    supabase = get_supabase()

    if review.status not in ["Approved", "Rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Approved or Rejected."
        )

    application = get_record(
        "mentor_applications",
        application_id,
        "Mentor application not found."
    )

    if application["status"] != "Pending":
        raise HTTPException(
            status_code=409,
            detail="This application has already been reviewed."
        )

    now = current_timestamp()

    if review.status == "Rejected":
        if not review.rejection_reason or not review.rejection_reason.strip():
            raise HTTPException(
                status_code=400,
                detail="Please provide a rejection reason."
            )

        updated = update_record(
            "mentor_applications",
            application_id,
            {
                "status": "Rejected",
                "rejection_reason": review.rejection_reason.strip(),
                "reviewed_at": now,
                "updated_at": now
            },
            "Application not found."
        )

        return {
            "application": updated
        }

    existing_mentor = (
        supabase.table("mentors")
        .select("*")
        .eq("email", application["email"])
        .limit(1)
        .execute()
    )

    if existing_mentor.data:
        mentor = existing_mentor.data[0]
    else:
        mentor_data = {
            "full_name": application["full_name"],
            "email": application["email"],
            "phone": application.get("phone"),
            "expertise": application["expertise"],
            "experience_years": application["experience_years"],
            "organization": application.get("organization"),
            "designation": application.get("designation"),
            "location": application.get("location"),
            "bio": application.get("bio"),
            "linkedin_url": application.get("linkedin_url"),
            "availability_status": "Available",
            "verification_status": "Verified"
        }

        mentor_result = (
            supabase.table("mentors")
            .insert(mentor_data)
            .execute()
        )

        if not mentor_result.data:
            raise HTTPException(
                status_code=500,
                detail="Could not create the mentor record."
            )

        mentor = mentor_result.data[0]

    updated = update_record(
        "mentor_applications",
        application_id,
        {
            "status": "Approved",
            "approved_mentor_id": mentor["id"],
            "reviewed_at": now,
            "updated_at": now
        },
        "Application not found."
    )

    return {
        "application": updated,
        "mentor": mentor
    }