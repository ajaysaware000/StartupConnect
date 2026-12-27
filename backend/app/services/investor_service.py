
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
# INVESTOR MANAGEMENT
# ==========================================================

# CREATE INVESTOR
def create_investor_service(investor_data):
    data = investor_data.model_dump(exclude_none=True)

    # Validate investment range
    minimum = data.get("min_investment")
    maximum = data.get("max_investment")

    if (
        minimum is not None
        and maximum is not None
        and minimum > maximum
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum investment cannot exceed maximum investment."
        )

    # Set default investor statuses
    data["verification_status"] = "Pending"
    data["availability_status"] = "Available"

    return create_record(
        "investors",
        data,
        "Investor registration failed."
    )


# GET ALL INVESTORS
def get_all_investors_service():
    supabase = get_supabase()

    result = (
        supabase.table("investors")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data or []


# GET INVESTOR BY ID
def get_investor_by_id_service(investor_id):
    return get_record(
        "investors",
        investor_id,
        "Investor not found."
    )


# UPDATE INVESTOR
def update_investor_service(investor_id, investor_data):

    # Retrieve existing investor
    existing = get_record(
        "investors",
        investor_id,
        "Investor not found."
    )

    data = investor_data.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="No investor information provided for update."
        )

    # Validate updated investment range
    minimum = data.get(
        "min_investment",
        existing.get("min_investment")
    )

    maximum = data.get(
        "max_investment",
        existing.get("max_investment")
    )

    if (
        minimum is not None
        and maximum is not None
        and minimum > maximum
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum investment cannot exceed maximum investment."
        )

    data["updated_at"] = current_timestamp()

    return update_record(
        "investors",
        investor_id,
        data,
        "Investor not found."
    )


# DELETE INVESTOR
def delete_investor_service(investor_id):
    return delete_record(
        "investors",
        investor_id,
        "Investor not found."
    )


# ==========================================================
# INVESTOR VERIFICATION
# ==========================================================

# UPDATE INVESTOR VERIFICATION STATUS
def update_investor_verification_service(
    investor_id,
    verification_status
):
    allowed_statuses = [
        "Pending",
        "Verified",
        "Rejected"
    ]

    if verification_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid investor verification status."
        )

    return update_record(
        "investors",
        investor_id,
        {
            "verification_status": verification_status,
            "updated_at": current_timestamp()
        },
        "Investor not found."
    )


# ==========================================================
# INVESTOR AVAILABILITY
# ==========================================================

# UPDATE INVESTOR AVAILABILITY STATUS
def update_investor_availability_service(
    investor_id,
    availability_status
):
    allowed_statuses = [
        "Available",
        "Busy",
        "Unavailable"
    ]

    if availability_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid investor availability status."
        )

    return update_record(
        "investors",
        investor_id,
        {
            "availability_status": availability_status,
            "updated_at": current_timestamp()
        },
        "Investor not found."
    )
