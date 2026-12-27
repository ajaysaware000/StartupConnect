from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import create_record


def create_incubator_service(incubator_data):
    data = incubator_data.model_dump(exclude_none=True)

    if not data.get("name") or not data["name"].strip():
        raise HTTPException(
            status_code=400,
            detail="Incubator name is required."
        )

    data["name"] = data["name"].strip()

    return create_record(
        "incubators",
        data,
        "Incubator creation failed."
    )


def get_all_incubators_service():
    supabase = get_supabase()

    result = (
        supabase.table("incubators")
        .select("*")
        .order("name", desc=False)
        .execute()
    )

    return result.data or []