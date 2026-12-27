
from fastapi import HTTPException

from app.core.database import get_supabase
from app.services.database_service import current_timestamp


def get_settings_service():
    try:
        supabase = get_supabase()

        response = (
            supabase.table("incubator_settings")
            .select("*")
            .eq("id", 1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Settings record not found. Check the Supabase table."
            )

        return response.data[0]

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch settings: {str(error)}"
        )


def update_settings_service(settings):
    try:
        supabase = get_supabase()

        update_data = settings.model_dump(exclude_unset=True)

        if not update_data:
            raise HTTPException(
                status_code=400,
                detail="No settings fields were provided"
            )

        update_data["updated_at"] = current_timestamp()

        response = (
            supabase.table("incubator_settings")
            .update(update_data)
            .eq("id", 1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Settings record not found"
            )

        return response.data[0]

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not update settings: {str(error)}"
        )
