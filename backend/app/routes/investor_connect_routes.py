
from fastapi import APIRouter, HTTPException

from app.models.investor_connect import (
    InvestmentApplicationCreate,
    InvestmentApplicationUpdate,
    InvestmentProposalCreate,
    InvestmentProposalUpdate,
    InvestorMeetingCreate,
    InvestorMeetingUpdate,
    InvestmentUpdateCreate,
    InvestmentCommunicationCreate,
    InvestmentCommunicationUpdate,
)

from app.services.investor_connect_service import (
    create_investment_application_service,
    get_all_investment_applications_service,
    get_investment_application_by_id_service,
    update_investment_application_service,
    delete_investment_application_service,

    create_investment_proposal_service,
    get_all_investment_proposals_service,
    get_investment_proposal_by_id_service,
    update_investment_proposal_service,
    delete_investment_proposal_service,

    create_investor_meeting_service,
    get_all_investor_meetings_service,
    get_investor_meeting_by_id_service,
    update_investor_meeting_service,
    delete_investor_meeting_service,

    create_investment_update_service,
    get_all_investment_updates_service,
    get_application_updates_service,

    create_investment_communication_service,
    get_all_investment_communications_service,
    get_application_communications_service,
    update_investment_communication_service,
    delete_investment_communication_service,
)


router = APIRouter(
    tags=["Investor Connect & Tracker"]
)


# ==========================================================
# 1. INVESTMENT APPLICATIONS
# ==========================================================

@router.post("/investment-applications", status_code=201)
def create_investment_application(
    application: InvestmentApplicationCreate
):
    try:
        record = create_investment_application_service(
            application.model_dump(exclude_none=True)
        )

        return {
            "status": "success",
            "message": "Investment application submitted successfully.",
            "application": record
        }

    except HTTPException:
        raise


@router.get("/investment-applications")
def get_investment_applications():
    try:
        records = get_all_investment_applications_service()

        return {
            "status": "success",
            "total": len(records),
            "applications": records
        }

    except HTTPException:
        raise


@router.get("/investment-applications/{application_id}")
def get_investment_application(application_id: int):
    try:
        record = get_investment_application_by_id_service(
            application_id
        )

        return {
            "status": "success",
            "application": record
        }

    except HTTPException:
        raise


@router.put("/investment-applications/{application_id}")
def update_investment_application(
    application_id: int,
    update: InvestmentApplicationUpdate
):
    try:
        record = update_investment_application_service(
            application_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Investment application updated successfully.",
            "application": record
        }

    except HTTPException:
        raise


@router.delete("/investment-applications/{application_id}")
def delete_investment_application(application_id: int):
    try:
        record = delete_investment_application_service(
            application_id
        )

        return {
            "status": "success",
            "message": "Investment application deleted successfully.",
            "deleted_application": record
        }

    except HTTPException:
        raise


# ==========================================================
# 2. INVESTMENT PROPOSALS
# ==========================================================

@router.post("/investment-proposals", status_code=201)
def create_investment_proposal(
    proposal: InvestmentProposalCreate
):
    try:
        record = create_investment_proposal_service(
            proposal.model_dump(exclude_none=True)
        )

        return {
            "status": "success",
            "message": "Investment proposal created successfully.",
            "proposal": record
        }

    except HTTPException:
        raise


@router.get("/investment-proposals")
def get_investment_proposals():
    try:
        records = get_all_investment_proposals_service()

        return {
            "status": "success",
            "total": len(records),
            "proposals": records
        }

    except HTTPException:
        raise


@router.get("/investment-proposals/{proposal_id}")
def get_investment_proposal(proposal_id: int):
    try:
        record = get_investment_proposal_by_id_service(
            proposal_id
        )

        return {
            "status": "success",
            "proposal": record
        }

    except HTTPException:
        raise


@router.put("/investment-proposals/{proposal_id}")
def update_investment_proposal(
    proposal_id: int,
    update: InvestmentProposalUpdate
):
    try:
        record = update_investment_proposal_service(
            proposal_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Investment proposal updated successfully.",
            "proposal": record
        }

    except HTTPException:
        raise


@router.delete("/investment-proposals/{proposal_id}")
def delete_investment_proposal(proposal_id: int):
    try:
        record = delete_investment_proposal_service(
            proposal_id
        )

        return {
            "status": "success",
            "message": "Investment proposal deleted successfully.",
            "deleted_proposal": record
        }

    except HTTPException:
        raise


# ==========================================================
# 3. INVESTOR MEETINGS
# ==========================================================

@router.post("/investor-meetings", status_code=201)
def create_investor_meeting(meeting: InvestorMeetingCreate):
    try:
        record = create_investor_meeting_service(
            meeting.model_dump(exclude_none=True)
        )

        return {
            "status": "success",
            "message": "Investor meeting scheduled successfully.",
            "meeting": record
        }

    except HTTPException:
        raise


@router.get("/investor-meetings")
def get_investor_meetings():
    try:
        records = get_all_investor_meetings_service()

        return {
            "status": "success",
            "total": len(records),
            "meetings": records
        }

    except HTTPException:
        raise


@router.get("/investor-meetings/{meeting_id}")
def get_investor_meeting(meeting_id: int):
    try:
        record = get_investor_meeting_by_id_service(
            meeting_id
        )

        return {
            "status": "success",
            "meeting": record
        }

    except HTTPException:
        raise


@router.put("/investor-meetings/{meeting_id}")
def update_investor_meeting(
    meeting_id: int,
    update: InvestorMeetingUpdate
):
    try:
        record = update_investor_meeting_service(
            meeting_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Investor meeting updated successfully.",
            "meeting": record
        }

    except HTTPException:
        raise


@router.delete("/investor-meetings/{meeting_id}")
def delete_investor_meeting(meeting_id: int):
    try:
        record = delete_investor_meeting_service(
            meeting_id
        )

        return {
            "status": "success",
            "message": "Investor meeting deleted successfully.",
            "deleted_meeting": record
        }

    except HTTPException:
        raise


# ==========================================================
# 4. INVESTMENT UPDATES / TRACKER
# ==========================================================

@router.post("/investment-updates", status_code=201)
def create_investment_update(update: InvestmentUpdateCreate):
    try:
        result = create_investment_update_service(
            update.model_dump(exclude_none=True)
        )

        return result

    except HTTPException:
        raise


@router.get("/investment-updates")
def get_investment_updates():
    try:
        records = get_all_investment_updates_service()

        return {
            "status": "success",
            "total": len(records),
            "updates": records
        }

    except HTTPException:
        raise


@router.get("/investment-updates/{application_id}")
def get_application_updates(application_id: int):
    try:
        records = get_application_updates_service(
            application_id
        )

        return {
            "status": "success",
            "total": len(records),
            "updates": records
        }

    except HTTPException:
        raise


# ==========================================================
# 5. INVESTMENT COMMUNICATIONS
# ==========================================================

@router.post("/investment-communications", status_code=201)
def create_investment_communication(
    communication: InvestmentCommunicationCreate
):
    try:
        record = create_investment_communication_service(
            communication.model_dump(exclude_none=True)
        )

        return {
            "status": "success",
            "message": "Communication recorded successfully.",
            "communication": record
        }

    except HTTPException:
        raise


@router.get("/investment-communications")
def get_investment_communications():
    try:
        records = get_all_investment_communications_service()

        return {
            "status": "success",
            "total": len(records),
            "communications": records
        }

    except HTTPException:
        raise


@router.get("/investment-communications/{application_id}")
def get_application_communications(application_id: int):
    try:
        records = get_application_communications_service(
            application_id
        )

        return {
            "status": "success",
            "total": len(records),
            "communications": records
        }

    except HTTPException:
        raise


@router.put("/investment-communications/{communication_id}")
def update_investment_communication(
    communication_id: int,
    update: InvestmentCommunicationUpdate
):
    try:
        record = update_investment_communication_service(
            communication_id,
            update.model_dump(exclude_unset=True)
        )

        return {
            "status": "success",
            "message": "Communication updated successfully.",
            "communication": record
        }

    except HTTPException:
        raise


@router.delete("/investment-communications/{communication_id}")
def delete_investment_communication(communication_id: int):
    try:
        record = delete_investment_communication_service(
            communication_id
        )

        return {
            "status": "success",
            "message": "Communication deleted successfully.",
            "deleted_communication": record
        }

    except HTTPException:
        raise
