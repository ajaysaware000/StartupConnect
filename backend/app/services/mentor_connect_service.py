
from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import (
    current_timestamp,
    get_record,
    create_record,
    update_record,
    delete_record,
)


# ==========================================================
# MENTOR REQUESTS
# ==========================================================

MENTOR_REQUEST_STATUSES = [
    "Pending",
    "Approved",
    "Rejected",
    "Completed",
    "Cancelled"
]


def create_mentor_request_service(request_data):
    get_record(
        "startups",
        request_data.startup_id,
        "Startup not found."
    )

    mentor = get_record(
        "mentors",
        request_data.mentor_id,
        "Mentor not found."
    )

    if mentor.get("verification_status") != "Verified":
        raise HTTPException(
            status_code=400,
            detail="Only verified mentors can receive requests."
        )

    if mentor.get("availability_status") == "Unavailable":
        raise HTTPException(
            status_code=400,
            detail="This mentor is currently unavailable."
        )

    return create_record(
        "mentor_requests",
        request_data.model_dump(exclude_none=True),
        "Mentor request creation failed."
    )


def get_all_mentor_requests_service():
    supabase = get_supabase()

    result = (
        supabase.table("mentor_requests")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data or []


def get_mentor_request_by_id_service(request_id):
    return get_record(
        "mentor_requests",
        request_id,
        "Mentor request not found."
    )


def update_mentor_request_service(request_id, request_data):
    if request_data.status not in MENTOR_REQUEST_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid mentor request status."
        )

    data = {
        "status": request_data.status,
        "updated_at": current_timestamp()
    }

    if request_data.status in ["Approved", "Rejected"]:
        data["reviewed_at"] = current_timestamp()

    return update_record(
        "mentor_requests",
        request_id,
        data,
        "Mentor request not found."
    )


def delete_mentor_request_service(request_id):
    return delete_record(
        "mentor_requests",
        request_id,
        "Mentor request not found."
    )


# ==========================================================
# MENTOR SESSIONS
# ==========================================================

MENTOR_SESSION_STATUSES = [
    "Scheduled",
    "Completed",
    "Cancelled"
]


def create_mentor_session_service(session_data):
    get_record(
        "startups",
        session_data.startup_id,
        "Startup not found."
    )

    get_record(
        "mentors",
        session_data.mentor_id,
        "Mentor not found."
    )

    if session_data.status not in MENTOR_SESSION_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid session status."
        )

    if session_data.request_id is not None:
        request = get_record(
            "mentor_requests",
            session_data.request_id,
            "Mentor request not found."
        )

        if request["startup_id"] != session_data.startup_id:
            raise HTTPException(
                status_code=400,
                detail="Session startup does not match the mentor request."
            )

        if request["mentor_id"] != session_data.mentor_id:
            raise HTTPException(
                status_code=400,
                detail="Session mentor does not match the mentor request."
            )

        if request["status"] != "Approved":
            raise HTTPException(
                status_code=400,
                detail="Only approved mentor requests can be scheduled."
            )

    return create_record(
        "mentor_sessions",
        session_data.model_dump(exclude_none=True),
        "Mentor session creation failed."
    )


def get_all_mentor_sessions_service():
    supabase = get_supabase()

    result = (
        supabase.table("mentor_sessions")
        .select("*")
        .order("session_date", desc=False)
        .execute()
    )

    return result.data or []


def get_mentor_session_by_id_service(session_id):
    return get_record(
        "mentor_sessions",
        session_id,
        "Mentor session not found."
    )


def update_mentor_session_service(session_id, session_data):
    data = session_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No session information provided."
        )

    if (
        "status" in data
        and data["status"] not in MENTOR_SESSION_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid session status."
        )

    data["updated_at"] = current_timestamp()

    return update_record(
        "mentor_sessions",
        session_id,
        data,
        "Mentor session not found."
    )


def delete_mentor_session_service(session_id):
    return delete_record(
        "mentor_sessions",
        session_id,
        "Mentor session not found."
    )


# ==========================================================
# MENTOR FEEDBACK
# ==========================================================

MENTOR_FEEDBACK_TYPES = [
    "StartupToMentor",
    "MentorToStartup"
]


def create_mentor_feedback_service(feedback_data):
    if feedback_data.feedback_type not in MENTOR_FEEDBACK_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid feedback type."
        )

    session = get_record(
        "mentor_sessions",
        feedback_data.session_id,
        "Mentor session not found."
    )

    if session["status"] != "Completed":
        raise HTTPException(
            status_code=400,
            detail="Feedback can only be submitted for completed sessions."
        )

    if int(session["startup_id"]) != feedback_data.startup_id:
        raise HTTPException(
            status_code=400,
            detail="Feedback startup does not match the session."
        )

    if int(session["mentor_id"]) != feedback_data.mentor_id:
        raise HTTPException(
            status_code=400,
            detail="Feedback mentor does not match the session."
        )

    return create_record(
        "mentor_feedback",
        feedback_data.model_dump(exclude_none=True),
        "Mentor feedback submission failed."
    )


def get_all_mentor_feedback_service():
    supabase = get_supabase()

    result = (
        supabase.table("mentor_feedback")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data or []


def update_mentor_feedback_service(feedback_id, feedback_data):
    data = feedback_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No valid feedback fields provided."
        )

    return update_record(
        "mentor_feedback",
        feedback_id,
        data,
        "Feedback not found."
    )


def delete_mentor_feedback_service(feedback_id):
    return delete_record(
        "mentor_feedback",
        feedback_id,
        "Feedback not found."
    )
