
from fastapi import APIRouter, HTTPException

from app.models.investor import (
    InvestorCreate,
    InvestorUpdate,
    InvestorVerificationUpdate,
    InvestorAvailabilityUpdate,
)

from app.services.investor_service import (
    create_investor_service,
    get_all_investors_service,
    get_investor_by_id_service,
    update_investor_service,
    delete_investor_service,
    update_investor_verification_service,
    update_investor_availability_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Investor Management"]
)


# ==========================================================
# 1. CREATE INVESTOR
# ==========================================================

@router.post("/investors", status_code=201)
def create_investor(investor: InvestorCreate):
    try:
        record = create_investor_service(investor)

        return {
            "status": "success",
            "message": "Investor registered successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Investor registration failed", error)


# ==========================================================
# 2. GET ALL INVESTORS
# ==========================================================

@router.get("/investors")
def get_investors():
    try:
        investors = get_all_investors_service()

        return {
            "status": "success",
            "total": len(investors),
            "investors": investors
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve investors", error)


# ==========================================================
# 3. GET INVESTOR BY ID
# ==========================================================

@router.get("/investors/{investor_id}")
def get_investor(investor_id: int):
    try:
        investor = get_investor_by_id_service(investor_id)

        return {
            "status": "success",
            "investor": investor
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve investor", error)


# ==========================================================
# 4. UPDATE INVESTOR
# ==========================================================

@router.put("/investors/{investor_id}")
def update_investor(
    investor_id: int,
    investor: InvestorUpdate
):
    try:
        record = update_investor_service(
            investor_id,
            investor
        )

        return {
            "status": "success",
            "message": "Investor details updated successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor", error)


# ==========================================================
# 5. DELETE INVESTOR
# ==========================================================

@router.delete("/investors/{investor_id}")
def delete_investor(investor_id: int):
    try:
        existing = delete_investor_service(investor_id)

        return {
            "status": "success",
            "message": "Investor deleted successfully.",
            "deleted_investor": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete investor", error)


# ==========================================================
# 6. UPDATE INVESTOR VERIFICATION
# ==========================================================

@router.put("/investors/{investor_id}/verification")
def update_investor_verification(
    investor_id: int,
    update: InvestorVerificationUpdate
):
    try:
        record = update_investor_verification_service(
            investor_id,
            update.verification_status
        )

        return {
            "status": "success",
            "message": "Investor verification updated successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor verification", error)


# ==========================================================
# 7. UPDATE INVESTOR AVAILABILITY
# ==========================================================

@router.put("/investors/{investor_id}/availability")
def update_investor_availability(
    investor_id: int,
    update: InvestorAvailabilityUpdate
):
    try:
        record = update_investor_availability_service(
            investor_id,
            update.availability_status
        )

        return {
            "status": "success",
            "message": "Investor availability updated successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor availability", error)
