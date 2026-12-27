from datetime import datetime, timezone

from fastapi import HTTPException

from app.core.database import get_supabase


def current_timestamp():
    return datetime.now(timezone.utc).isoformat()


def get_record(table, record_id, message):
    supabase = get_supabase()

    result = (
        supabase.table(table)
        .select("*")
        .eq("id", record_id)
        .execute()
    )

    if not result.data:
        raise HTTPException(status_code=404, detail=message)

    return result.data[0]


def create_record(table, data, message):
    supabase = get_supabase()

    result = supabase.table(table).insert(data).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail=message)

    return result.data[0]


def update_record(table, record_id, data, message):
    supabase = get_supabase()

    result = (
        supabase.table(table)
        .update(data)
        .eq("id", record_id)
        .execute()
    )

    if not result.data:
        raise HTTPException(status_code=404, detail=message)

    return result.data[0]


def delete_record(table, record_id, message):
    supabase = get_supabase()

    existing = get_record(table, record_id, message)

    supabase.table(table).delete().eq("id", record_id).execute()

    return existing


def handle_error(message, error):
    raise HTTPException(
        status_code=500,
        detail=f"{message}: {str(error)}"
    )