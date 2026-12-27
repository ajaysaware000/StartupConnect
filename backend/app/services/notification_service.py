from app.core.database import get_supabase
from app.services.database_service import current_timestamp


def get_all_notifications_service():
    supabase = get_supabase()

    response = (
        supabase.table("notifications")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return response.data or []


def create_notification_service(notification_data):
    supabase = get_supabase()

    data = notification_data.model_dump()

    response = (
        supabase.table("notifications")
        .insert(data)
        .execute()
    )

    return response.data[0] if response.data else None


def get_notification_by_id_service(notification_id):
    supabase = get_supabase()

    response = (
        supabase.table("notifications")
        .select("*")
        .eq("id", notification_id)
        .execute()
    )

    return response.data[0] if response.data else None


def update_notification_service(notification_id, notification_data):
    supabase = get_supabase()

    data = notification_data.model_dump(exclude_unset=True)

    if not data:
        return None

    data["updated_at"] = current_timestamp()

    response = (
        supabase.table("notifications")
        .update(data)
        .eq("id", notification_id)
        .execute()
    )

    return response.data[0] if response.data else None


def mark_notification_as_read_service(notification_id):
    supabase = get_supabase()

    response = (
        supabase.table("notifications")
        .update({
            "is_read": True,
            "updated_at": current_timestamp()
        })
        .eq("id", notification_id)
        .execute()
    )

    return response.data[0] if response.data else None


def mark_all_notifications_read_service():
    supabase = get_supabase()

    response = (
        supabase.table("notifications")
        .update({
            "is_read": True,
            "updated_at": current_timestamp()
        })
        .eq("is_read", False)
        .execute()
    )

    return len(response.data or [])


def delete_notification_service(notification_id):
    supabase = get_supabase()

    response = (
        supabase.table("notifications")
        .delete()
        .eq("id", notification_id)
        .execute()
    )

    return bool(response.data)


def delete_all_notifications_service():
    supabase = get_supabase()

    response = (
        supabase.table("notifications")
        .delete()
        .gte("id", 0)
        .execute()
    )

    return len(response.data or [])