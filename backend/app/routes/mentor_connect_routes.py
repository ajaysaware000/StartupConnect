
from fastapi import APIRouter, HTTPException

from app.models.mentor_connect import (
    MentorRequestCreate,
    MentorRequestUpdate,
    MentorSessionCreate,
    MentorSessionUpdate,
    MentorFeedbackCreate,
    MentorFeedbackUpdate,
)

from app.services.mentor_connect_service import (
    create_mentor_request_service,
    get_all_mentor_requests_service,
    get_mentor_request_by_id_service,
    update_mentor_request_service,
    delete_mentor_request_service,

    create_mentor_session_service,
    get_all_mentor_sessions_service,
    get_mentor_session_by_id_service,
    update_mentor_session_service,
    delete_mentor_session_service,

    create_mentor_feedback_service,
    get_all_mentor_feedback_service,
    update_mentor_feedback_service,
    delete_mentor_feedback_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Mentor Connect & Tracker"]
)


# ==========================================================
# MENTOR REQUESTS
# ==========================================================

@router.post("/mentor-requests", status_code=201)
def create_mentor_request(request: MentorRequestCreate):
    try:
        record = create_mentor_request_service(request)

        return {
            "status": "success",
            "message": "Mentor request submitted successfully.",
            "mentor_request": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create mentor request", error)


@router.get("/mentor-requests")
def get_mentor_requests():
    try:
        records = get_all_mentor_requests_service()

        return {
            "status": "success",
            "total": len(records),
            "mentor_requests": records
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor requests", error)


@router.get("/mentor-requests/{request_id}")
def get_mentor_request(request_id: int):
    try:
        record = get_mentor_request_by_id_service(request_id)

        return {
            "status": "success",
            "mentor_request": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor request", error)


@router.put("/mentor-requests/{request_id}")
def update_mentor_request(
    request_id: int,
    update: MentorRequestUpdate
):
    try:
        record = update_mentor_request_service(
            request_id,
            update
        )

        return {
            "status": "success",
            "message": f"Mentor request {update.status.lower()} successfully.",
            "mentor_request": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor request", error)


@router.delete("/mentor-requests/{request_id}")
def delete_mentor_request(request_id: int):
    try:
        record = delete_mentor_request_service(request_id)

        return {
            "status": "success",
            "message": "Mentor request deleted successfully.",
            "deleted_request": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor request", error)


# ==========================================================
# MENTOR SESSIONS
# ==========================================================

@router.post("/mentor-sessions", status_code=201)
def create_mentor_session(session: MentorSessionCreate):
    try:
        record = create_mentor_session_service(session)

        return {
            "status": "success",
            "message": "Mentor session scheduled successfully.",
            "mentor_session": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not schedule mentor session", error)


@router.get("/mentor-sessions")
def get_mentor_sessions():
    try:
        records = get_all_mentor_sessions_service()

        return {
            "status": "success",
            "total": len(records),
            "mentor_sessions": records
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor sessions", error)


@router.get("/mentor-sessions/{session_id}")
def get_mentor_session(session_id: int):
    try:
        record = get_mentor_session_by_id_service(session_id)

        return {
            "status": "success",
            "mentor_session": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor session", error)


@router.put("/mentor-sessions/{session_id}")
def update_mentor_session(
    session_id: int,
    update: MentorSessionUpdate
):
    try:
        record = update_mentor_session_service(
            session_id,
            update
        )

        return {
            "status": "success",
            "message": "Mentor session updated successfully.",
            "mentor_session": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor session", error)


@router.delete("/mentor-sessions/{session_id}")
def delete_mentor_session(session_id: int):
    try:
        record = delete_mentor_session_service(session_id)

        return {
            "status": "success",
            "message": "Mentor session deleted successfully.",
            "deleted_session": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor session", error)


# ==========================================================
# MENTOR FEEDBACK
# ==========================================================

@router.post("/mentor-feedback", status_code=201)
def create_mentor_feedback(feedback: MentorFeedbackCreate):
    try:
        record = create_mentor_feedback_service(feedback)

        return {
            "status": "success",
            "message": "Feedback submitted successfully.",
            "feedback": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not submit mentor feedback", error)


@router.get("/mentor-feedback")
def get_mentor_feedback():
    try:
        records = get_all_mentor_feedback_service()

        return {
            "status": "success",
            "total": len(records),
            "feedback": records
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor feedback", error)


@router.put("/mentor-feedback/{feedback_id}")
def update_mentor_feedback(
    feedback_id: int,
    feedback: MentorFeedbackUpdate
):
    try:
        record = update_mentor_feedback_service(
            feedback_id,
            feedback
        )

        return {
            "status": "success",
            "message": "Feedback updated successfully.",
            "feedback": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor feedback", error)


@router.delete("/mentor-feedback/{feedback_id}")
def delete_mentor_feedback(feedback_id: int):
    try:
        record = delete_mentor_feedback_service(feedback_id)

        return {
            "status": "success",
            "message": "Feedback deleted successfully.",
            "deleted_feedback": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor feedback", error)
