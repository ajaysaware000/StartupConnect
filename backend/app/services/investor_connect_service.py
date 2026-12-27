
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
# STATUS CONSTANTS
# ==========================================================

INVESTMENT_APPLICATION_STATUSES = [
    "Submitted",
    "Under Review",
    "Interested",
    "Rejected",
    "Meeting Scheduled",
    "Due Diligence",
    "Committed",
    "Closed"
]

PROPOSAL_STATUSES = [
    "Draft",
    "Sent",
    "Under Review",
    "Accepted",
    "Rejected",
    "Withdrawn"
]

MEETING_STATUSES = [
    "Scheduled",
    "Completed",
    "Cancelled",
    "Rescheduled"
]

SENDER_TYPES = ["Startup", "Investor", "Incubator"]

COMMUNICATION_TYPES = [
    "Message",
    "Email",
    "Call",
    "Meeting",
    "Other"
]


# ==========================================================
# INVESTMENT APPLICATIONS
# ==========================================================

def create_investment_application_service(application_data):
    get_record(
        "startups",
        application_data.startup_id,
        "Startup not found."
    )

    investor = get_record(
        "investors",
        application_data.investor_id,
        "Investor not found."
    )

    if investor.get("verification_status") != "Verified":
        raise HTTPException(
            status_code=400,
            detail="Only verified investors can receive applications."
        )

    data = application_data.model_dump(exclude_none=True)
    data["status"] = "Submitted"

    return create_record(
        "investment_applications",
        data,
        "Investment application creation failed."
    )


def get_all_investment_applications_service():
    supabase = get_supabase()

    result = (
        supabase.table("investment_applications")
        .select("*")
        .order("application_date", desc=True)
        .execute()
    )

    return result.data or []


def get_investment_application_by_id_service(application_id):
    return get_record(
        "investment_applications",
        application_id,
        "Investment application not found."
    )


def update_investment_application_service(
    application_id,
    application_data
):
    get_record(
        "investment_applications",
        application_id,
        "Investment application not found."
    )

    data = application_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No application information provided."
        )

    if (
        "status" in data
        and data["status"] not in INVESTMENT_APPLICATION_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid investment application status."
        )

    data["updated_at"] = current_timestamp()

    if "status" in data:
        data["reviewed_at"] = current_timestamp()

    return update_record(
        "investment_applications",
        application_id,
        data,
        "Investment application not found."
    )


def delete_investment_application_service(application_id):
    return delete_record(
        "investment_applications",
        application_id,
        "Investment application not found."
    )


# ==========================================================
# INVESTMENT PROPOSALS
# ==========================================================

def create_investment_proposal_service(proposal_data):
    get_record(
        "investment_applications",
        proposal_data.application_id,
        "Investment application not found."
    )

    if proposal_data.status not in PROPOSAL_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid proposal status."
        )

    return create_record(
        "investment_proposals",
        proposal_data.model_dump(exclude_none=True),
        "Investment proposal creation failed."
    )


def get_all_investment_proposals_service():
    supabase = get_supabase()

    result = (
        supabase.table("investment_proposals")
        .select("*")
        .order("proposed_at", desc=True)
        .execute()
    )

    return result.data or []


def get_investment_proposal_by_id_service(proposal_id):
    return get_record(
        "investment_proposals",
        proposal_id,
        "Investment proposal not found."
    )


def update_investment_proposal_service(proposal_id, proposal_data):
    get_record(
        "investment_proposals",
        proposal_id,
        "Investment proposal not found."
    )

    data = proposal_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No proposal information provided."
        )

    if (
        "status" in data
        and data["status"] not in PROPOSAL_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid proposal status."
        )

    data["updated_at"] = current_timestamp()

    if data.get("status") in ["Accepted", "Rejected"]:
        data["responded_at"] = current_timestamp()

    return update_record(
        "investment_proposals",
        proposal_id,
        data,
        "Investment proposal not found."
    )


def delete_investment_proposal_service(proposal_id):
    return delete_record(
        "investment_proposals",
        proposal_id,
        "Investment proposal not found."
    )


# ==========================================================
# INVESTOR MEETINGS
# ==========================================================

def create_investor_meeting_service(meeting_data):
    get_record(
        "investment_applications",
        meeting_data.application_id,
        "Investment application not found."
    )

    if meeting_data.status not in MEETING_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid meeting status."
        )

    return create_record(
        "investor_meetings",
        meeting_data.model_dump(exclude_none=True),
        "Investor meeting creation failed."
    )


def get_all_investor_meetings_service():
    supabase = get_supabase()

    result = (
        supabase.table("investor_meetings")
        .select("*")
        .order("meeting_date", desc=False)
        .execute()
    )

    return result.data or []


def get_investor_meeting_by_id_service(meeting_id):
    return get_record(
        "investor_meetings",
        meeting_id,
        "Investor meeting not found."
    )


def update_investor_meeting_service(meeting_id, meeting_data):
    get_record(
        "investor_meetings",
        meeting_id,
        "Investor meeting not found."
    )

    data = meeting_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No meeting information provided."
        )

    if (
        "status" in data
        and data["status"] not in MEETING_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid meeting status."
        )

    data["updated_at"] = current_timestamp()

    return update_record(
        "investor_meetings",
        meeting_id,
        data,
        "Investor meeting not found."
    )


def delete_investor_meeting_service(meeting_id):
    return delete_record(
        "investor_meetings",
        meeting_id,
        "Investor meeting not found."
    )


# ==========================================================
# INVESTMENT UPDATES / TRACKER
# ==========================================================

def create_investment_update_service(update_data):
    application = get_record(
        "investment_applications",
        update_data.application_id,
        "Investment application not found."
    )

    if update_data.new_status not in INVESTMENT_APPLICATION_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid investment application status."
        )

    data = update_data.model_dump(exclude_none=True)
    data["previous_status"] = application["status"]

    history_record = create_record(
        "investment_updates",
        data,
        "Investment update creation failed."
    )

    application_record = update_record(
        "investment_applications",
        update_data.application_id,
        {
            "status": update_data.new_status,
            "reviewed_at": current_timestamp(),
            "updated_at": current_timestamp()
        },
        "Investment application not found."
    )

    return {
        "update": history_record,
        "application": application_record
    }


def get_all_investment_updates_service():
    supabase = get_supabase()

    result = (
        supabase.table("investment_updates")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data or []


def get_application_updates_service(application_id):
    get_record(
        "investment_applications",
        application_id,
        "Investment application not found."
    )

    supabase = get_supabase()

    result = (
        supabase.table("investment_updates")
        .select("*")
        .eq("application_id", application_id)
        .order("created_at", desc=True)
        .execute()
    )

    return result.data or []


# ==========================================================
# INVESTMENT COMMUNICATIONS
# ==========================================================

def create_investment_communication_service(communication_data):
    get_record(
        "investment_applications",
        communication_data.application_id,
        "Investment application not found."
    )

    if communication_data.sender_type not in SENDER_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid sender type."
        )

    if communication_data.communication_type not in COMMUNICATION_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid communication type."
        )

    return create_record(
        "investment_communications",
        communication_data.model_dump(exclude_none=True),
        "Investment communication creation failed."
    )


def get_all_investment_communications_service():
    supabase = get_supabase()

    result = (
        supabase.table("investment_communications")
        .select("*")
        .order("communication_date", desc=True)
        .execute()
    )

    return result.data or []


def get_application_communications_service(application_id):
    get_record(
        "investment_applications",
        application_id,
        "Investment application not found."
    )

    supabase = get_supabase()

    result = (
        supabase.table("investment_communications")
        .select("*")
        .eq("application_id", application_id)
        .order("communication_date", desc=True)
        .execute()
    )

    return result.data or []


def update_investment_communication_service(
    communication_id,
    communication_data
):
    get_record(
        "investment_communications",
        communication_id,
        "Investment communication not found."
    )

    data = communication_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No communication information provided."
        )

    if (
        "sender_type" in data
        and data["sender_type"] not in SENDER_TYPES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid sender type."
        )

    if (
        "communication_type" in data
        and data["communication_type"] not in COMMUNICATION_TYPES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid communication type."
        )

    return update_record(
        "investment_communications",
        communication_id,
        data,
        "Investment communication not found."
    )


def delete_investment_communication_service(communication_id):
    return delete_record(
        "investment_communications",
        communication_id,
        "Investment communication not found."
    )
